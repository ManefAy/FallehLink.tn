<?php

return [
    'frontend_url' => rtrim((string) env('FELLAHLINK_FRONTEND_URL', 'http://localhost:5173'), '/'),

    'commission_rate' => (float) env('FELLAHLINK_COMMISSION_RATE', 0.06),

    'ai_service' => [
        'url' => rtrim((string) env('FELLAHLINK_AI_SERVICE_URL', 'http://127.0.0.1:8001'), '/'),
        'timeout' => (int) env('FELLAHLINK_AI_SERVICE_TIMEOUT', 5),
        'connect_timeout' => (int) env('FELLAHLINK_AI_SERVICE_CONNECT_TIMEOUT', 2),
        'confidence_threshold' => (float) env('FELLAHLINK_AI_CONFIDENCE_THRESHOLD', 0.70),
    ],
];
