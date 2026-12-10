<?php

namespace App\Models;

use App\Enums\StatutServiceIA;
use App\Enums\TypeIntentionChatbot;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'client_id',
    'question_client',
    'intention_detectee',
    'reponse_ia',
    'statut',
    'date_echange',
])]
class EchangeChatbotClient extends Model
{
    protected $table = 'echanges_chatbot_clients';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'intention_detectee' => TypeIntentionChatbot::class,
            'statut' => StatutServiceIA::class,
            'date_echange' => 'datetime',
        ];
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(User::class, 'client_id');
    }
}
