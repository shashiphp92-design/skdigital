<?php
/**
 * Self-hosted Gmail SMTP Mailer for skdigital.cloud
 * Handles #lead-form (contact) and #freeAuditForm (audit) cleanly without third-party relays.
 */
declare(strict_types=1);

@ini_set('display_errors', '0');

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

function respondJson(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function cleanHeader(string $val): string
{
    return trim(str_replace(["\r", "\n", "\0"], ' ', $val));
}

function cleanText(string $val, int $maxLen = 4000): string
{
    $clean = trim(str_replace("\0", '', $val));
    if (function_exists('mb_substr')) {
        return mb_substr($clean, 0, $maxLen, 'UTF-8');
    }
    return substr($clean, 0, $maxLen);
}

function escHtml(string $val): string
{
    return htmlspecialchars($val, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function encodeMimeHeader(string $val): string
{
    $val = cleanHeader($val);
    if (preg_match('/[^\x20-\x7E]/', $val)) {
        return '=?UTF-8?B?' . base64_encode($val) . '?=';
    }
    return $val;
}

function loadMailConfig(): array
{
    $secrets = [];
    $candidatePaths = [
        dirname(__DIR__, 2) . '/skdigital-secrets/mail-secrets.php',
        __DIR__ . '/mail-secrets.php',
    ];
    foreach ($candidatePaths as $path) {
        if (@is_file($path) && @is_readable($path)) {
            $loaded = require $path;
            if (is_array($loaded)) {
                $secrets = $loaded;
                break;
            }
        }
    }

    $envPass = getenv('SMTP_PASS') ?: ($secrets['smtp_pass'] ?? '');
    return [
        'smtp_host'  => cleanHeader((string)(getenv('SMTP_HOST') ?: ($secrets['smtp_host'] ?? 'smtp.gmail.com'))),
        'smtp_port'  => (int)(getenv('SMTP_PORT') ?: ($secrets['smtp_port'] ?? 587)),
        'smtp_user'  => cleanHeader((string)(getenv('SMTP_USER') ?: ($secrets['smtp_user'] ?? ''))),
        'smtp_pass'  => str_replace(' ', '', (string)$envPass),
        'from_email' => cleanHeader((string)(getenv('MAIL_FROM') ?: ($secrets['from_email'] ?? ''))),
        'from_name'  => cleanHeader((string)(getenv('MAIL_FROM_NAME') ?: ($secrets['from_name'] ?? 'SK Digital Website'))),
        'to_email'   => cleanHeader((string)(getenv('MAIL_TO') ?: ($secrets['to_email'] ?? 'shashi@skdigital.cloud'))),
    ];
}

function smtpReadResponse($fp, array $expectedCodes): string
{
    $response = '';
    while (($line = fgets($fp, 8192)) !== false) {
        $response .= $line;
        if (strlen($line) < 4 || $line[3] === ' ') {
            break;
        }
    }
    $code = (int)substr($response, 0, 3);
    if (!in_array($code, $expectedCodes, true)) {
        throw new RuntimeException('SMTP unexpected response: ' . trim($response));
    }
    return $response;
}

function smtpCommand($fp, string $cmd, array $expectedCodes): string
{
    if (fwrite($fp, $cmd . "\r\n") === false) {
        throw new RuntimeException('SMTP write failed.');
    }
    return smtpReadResponse($fp, $expectedCodes);
}

function sendAttemptSmtp(array $cfg, int $port, bool $useSsl, string $subject, string $htmlBody, string $replyTo): void
{
    $remote = ($useSsl ? 'ssl://' : 'tcp://') . $cfg['smtp_host'] . ':' . $port;
    $ctx = stream_context_create([
        'ssl' => [
            'verify_peer'       => true,
            'verify_peer_name'  => true,
            'allow_self_signed' => false,
        ],
    ]);

    $errno = 0;
    $errstr = '';
    $fp = @stream_socket_client($remote, $errno, $errstr, 12, STREAM_CLIENT_CONNECT, $ctx);
    if (!$fp) {
        throw new RuntimeException("SMTP connect failed on port {$port}: {$errstr} ({$errno})");
    }
    stream_set_timeout($fp, 15);

    try {
        smtpReadResponse($fp, [220]);
        $ehloHost = preg_replace('/[^A-Za-z0-9.\-]/', '', $_SERVER['SERVER_NAME'] ?? 'skdigital.cloud') ?: 'skdigital.cloud';
        smtpCommand($fp, 'EHLO ' . $ehloHost, [250]);

        if (!$useSsl) {
            smtpCommand($fp, 'STARTTLS', [220]);
            $cryptoMethod = STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT;
            if (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT')) {
                $cryptoMethod |= STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT;
            }
            if (!@stream_socket_enable_crypto($fp, true, $cryptoMethod)) {
                throw new RuntimeException('SMTP STARTTLS negotiation failed.');
            }
            smtpCommand($fp, 'EHLO ' . $ehloHost, [250]);
        }

        smtpCommand($fp, 'AUTH LOGIN', [334]);
        smtpCommand($fp, base64_encode($cfg['smtp_user']), [334]);
        smtpCommand($fp, base64_encode($cfg['smtp_pass']), [235]);

        $fromEmail = $cfg['from_email'] ?: $cfg['smtp_user'];
        smtpCommand($fp, 'MAIL FROM:<' . $fromEmail . '>', [250]);
        smtpCommand($fp, 'RCPT TO:<' . $cfg['to_email'] . '>', [250, 251]);
        smtpCommand($fp, 'DATA', [354]);

        $msgId = '<' . bin2hex(random_bytes(12)) . '@' . $ehloHost . '>';
        $headers = [
            'Date: ' . date('r'),
            'Message-ID: ' . $msgId,
            'From: ' . encodeMimeHeader($cfg['from_name']) . ' <' . $fromEmail . '>',
            'To: <' . $cfg['to_email'] . '>',
            'Subject: ' . encodeMimeHeader($subject),
            'MIME-Version: 1.0',
            'Content-Type: text/html; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
        ];
        if ($replyTo !== '' && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
            $headers[] = 'Reply-To: <' . cleanHeader($replyTo) . '>';
        }

        $encodedBody = rtrim(chunk_split(base64_encode($htmlBody), 76, "\r\n"));
        $rawMessage = implode("\r\n", $headers) . "\r\n\r\n" . $encodedBody;
        $rawMessage = preg_replace('/^\./m', '..', $rawMessage);

        if (fwrite($fp, $rawMessage . "\r\n.\r\n") === false) {
            throw new RuntimeException('SMTP DATA transmission failed.');
        }
        smtpReadResponse($fp, [250]);
        @fwrite($fp, "QUIT\r\n");
    } finally {
        @fclose($fp);
    }
}

function sendViaSmtp(array $cfg, string $subject, string $htmlBody, string $replyTo): void
{
    $primaryPort = $cfg['smtp_port'] ?: 587;
    $primarySsl = ($primaryPort === 465);

    try {
        sendAttemptSmtp($cfg, $primaryPort, $primarySsl, $subject, $htmlBody, $replyTo);
    } catch (Throwable $firstErr) {
        $fallbackPort = ($primaryPort === 587) ? 465 : 587;
        $fallbackSsl = ($fallbackPort === 465);
        try {
            sendAttemptSmtp($cfg, $fallbackPort, $fallbackSsl, $subject, $htmlBody, $replyTo);
        } catch (Throwable $secondErr) {
            throw new RuntimeException($firstErr->getMessage() . ' | Fallback: ' . $secondErr->getMessage());
        }
    }
}

$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
$input = [];
if (stripos($contentType, 'application/json') !== false) {
    $raw = file_get_contents('php://input');
    $decoded = json_decode((string)$raw, true);
    if (is_array($decoded)) {
        $input = $decoded;
    }
} else {
    $input = $_POST;
}

$formType = cleanText((string)($input['form_type'] ?? ''), 30);
if ($formType === '') {
    $formType = isset($input['contact_info']) ? 'audit' : 'contact';
}

// Honeypot trap
if (cleanText((string)($input['_gotcha'] ?? ''), 100) !== '') {
    respondJson(200, ['ok' => true, 'message' => 'Received']);
}
if ($formType !== 'audit' && cleanText((string)($input['website_url'] ?? ''), 100) !== '') {
    respondJson(200, ['ok' => true, 'message' => 'Received']);
}

$cfg = loadMailConfig();
if ($cfg['smtp_user'] === '' || $cfg['smtp_pass'] === '' || $cfg['to_email'] === '') {
    error_log('SK Digital mailer configuration missing in mail-secrets.php or env.');
    respondJson(500, ['ok' => false, 'error' => 'Mail service is not configured on the server.']);
}

$submittedAt = date('Y-m-d H:i:s T');
$ipAddr = cleanText((string)($_SERVER['REMOTE_ADDR'] ?? 'Unknown'), 64);

if ($formType === 'audit') {
    $websiteUrl   = cleanText((string)($input['website_url'] ?? ''), 500);
    $contactInfo  = cleanText((string)($input['contact_info'] ?? ''), 300);
    $primaryFocus = cleanText((string)($input['primary_focus'] ?? 'Speed & Core Web Vitals'), 200);
    $sourcePage   = cleanText((string)($input['source_page'] ?? '/'), 200);

    if ($websiteUrl === '' || $contactInfo === '') {
        respondJson(422, ['ok' => false, 'error' => 'Please provide both your Website URL and Contact Info.']);
    }

    $replyTo = filter_var($contactInfo, FILTER_VALIDATE_EMAIL) ? $contactInfo : '';
    $subject = 'New Free Video Audit Request - ' . $websiteUrl;
    $rows = [
        ['Website URL', $websiteUrl],
        ['WhatsApp / Email', $contactInfo],
        ['Primary Focus Area', $primaryFocus],
        ['Source Page', $sourcePage],
        ['Submitted At', $submittedAt],
        ['Visitor IP', $ipAddr],
    ];
    $heading = 'New Free 3-Min Video Audit Request';
} else {
    $name       = cleanText((string)($input['name'] ?? ''), 150);
    $email      = cleanText((string)($input['email'] ?? ''), 200);
    $phone      = cleanText((string)($input['phone'] ?? 'Not provided'), 100);
    $service    = cleanText((string)($input['service'] ?? 'Custom Website Development'), 200);
    $budget     = cleanText((string)($input['budget'] ?? 'Not specified'), 150);
    $message    = cleanText((string)($input['message'] ?? ''), 5000);
    $sourcePage = cleanText((string)($input['source_page'] ?? '/'), 200);

    if ($name === '' || $email === '' || $message === '') {
        respondJson(422, ['ok' => false, 'error' => 'Please fill in your name, email, and project details.']);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respondJson(422, ['ok' => false, 'error' => 'Please enter a valid email address.']);
    }

    $replyTo = $email;
    $subject = 'New Client Inquiry: ' . $service . ' — ' . $name;
    $rows = [
        ['Name', $name],
        ['Email', $email],
        ['Phone / WhatsApp', $phone ?: 'Not provided'],
        ['Service Required', $service],
        ['Approximate Budget', $budget ?: 'Not specified'],
        ['Project Details', $message],
        ['Source Page', $sourcePage],
        ['Submitted At', $submittedAt],
        ['Visitor IP', $ipAddr],
    ];
    $heading = 'New Project Inquiry from skdigital.cloud';
}

$tableRowsHtml = '';
foreach ($rows as [$label, $value]) {
    $valHtml = nl2br(escHtml($value));
    $tableRowsHtml .= '<tr>'
        . '<td style="padding:10px 14px;border:1px solid #cbd5e1;background:#f8fafc;font-weight:600;color:#0f172a;width:180px;vertical-align:top;">' . escHtml($label) . '</td>'
        . '<td style="padding:10px 14px;border:1px solid #cbd5e1;background:#ffffff;color:#1e293b;word-break:break-word;">' . $valHtml . '</td>'
        . '</tr>';
}

$htmlBody = '<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;background:#f1f5f9;padding:24px;margin:0;">'
    . '<div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden;border:1px solid #cbd5e1;">'
    . '<div style="background:#0f172a;color:#ffffff;padding:18px 24px;">'
    . '<h2 style="margin:0;font-size:18px;">' . escHtml($heading) . '</h2>'
    . '<p style="margin:6px 0 0;font-size:13px;color:#94a3b8;">skdigital.cloud Direct SMTP Notification</p>'
    . '</div>'
    . '<div style="padding:20px 24px;">'
    . '<table style="width:100%;border-collapse:collapse;font-size:14px;">' . $tableRowsHtml . '</table>'
    . '</div>'
    . '</div></body></html>';

try {
    sendViaSmtp($cfg, $subject, $htmlBody, $replyTo);
    respondJson(200, ['ok' => true, 'message' => 'Email sent successfully.']);
} catch (Throwable $e) {
    error_log('SK Digital SMTP error: ' . $e->getMessage());
    respondJson(500, ['ok' => false, 'error' => 'Could not send email right now. Please connect via WhatsApp.']);
}
