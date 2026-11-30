<?php
/**
 * Example SMTP secrets template for skdigital.cloud.
 * Copy to api/mail-secrets.php (git-ignored) and fill in real values on the server.
 */
if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(403);
    exit;
}

return [
    'smtp_host'  => 'smtp.gmail.com',
    'smtp_port'  => 587, // 587 (STARTTLS) primary, automatic 465 (SSL) fallback
    'smtp_user'  => 'your-gmail-account@gmail.com',
    'smtp_pass'  => 'your-16-char-google-app-password',
    'from_email' => 'your-gmail-account@gmail.com',
    'from_name'  => 'SK Digital Website',
    'to_email'   => 'shashi@skdigital.cloud',
];
