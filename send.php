<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
  exit;
}

function clean_field($key, $max = 2000) {
  $val = isset($_POST[$key]) ? trim((string)$_POST[$key]) : '';
  $val = strip_tags($val);
  if (function_exists('mb_substr')) {
    return mb_substr($val, 0, $max, 'UTF-8');
  }
  return substr($val, 0, $max);
}

$name         = clean_field('name', 120);
$organisation = clean_field('organisation', 160);
$email        = clean_field('email', 200);
$phone        = clean_field('phone', 60);
$country      = clean_field('country', 100);
$sector       = clean_field('sector', 120);
$enquiry      = clean_field('enquiry', 160);
$message      = clean_field('message', 5000);
$budget       = clean_field('budget', 120);
$timeline     = clean_field('timeline', 120);
$method       = clean_field('method', 120);
$source_page  = clean_field('source_page', 300);

if ($name === '' || $email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $message === '') {
  http_response_code(400);
  echo json_encode(['success' => false, 'message' => 'Please complete your name, a valid email, and project description.']);
  exit;
}

$to = 'ile.achimugu@gmail.com';
$safeSubject = str_replace(["\r", "\n"], ' ', "New Project Enquiry — {$enquiry} — " . ($organisation ?: $name));
$safeReplyTo = str_replace(["\r", "\n"], '', $email);

$body = "New project submission from Lems Technologies website:\n\n"
      . "Name: {$name}\n"
      . "Organisation: {$organisation}\n"
      . "Email: {$email}\n"
      . "Phone: {$phone}\n"
      . "Country: {$country}\n"
      . "Industry / Sector: {$sector}\n"
      . "Nature of Enquiry: {$enquiry}\n"
      . ($budget   !== '' ? "Estimated Budget: {$budget}\n" : '')
      . ($timeline !== '' ? "Expected Timeline: {$timeline}\n" : '')
      . ($method   !== '' ? "Preferred Contact: {$method}\n" : '')
      . ($source_page !== '' ? "Sent From: {$source_page}\n" : '')
      . "\nProject Description:\n{$message}\n";

$headers = [];
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-Type: text/plain; charset=UTF-8';
$headers[] = 'From: Lems Technologies Website <hi@lemstechnologies.com.ng>';
$headers[] = "Reply-To: {$safeReplyTo}";
$headers[] = 'X-Mailer: PHP/' . phpversion();

$sent = @mail($to, $safeSubject, $body, implode("\r\n", $headers));

if ($sent) {
  echo json_encode(['success' => true, 'message' => 'Your project brief has been sent.']);
} else {
  http_response_code(500);
  echo json_encode([
    'success' => false,
    'message' => 'Could not send email from server right now. Please email hi@lemstechnologies.com.ng directly.'
  ]);
}
