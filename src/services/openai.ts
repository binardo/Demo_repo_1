import { CONFIG } from '../config';
import { Message, Persona } from '../types';

const getApiKey = (): string => {
  const key = import.meta.env.VITE_OPENAI_API_KEY;
  if (!key) {
    throw new Error('OPENAI_API_KEY is not set in environment variables');
  }
  return key;
};

export async function generatePersonaProfile(name: string): Promise<string> {
  const response = await fetch(CONFIG.apiEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({
      model: CONFIG.models.light,
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that creates concise persona profiles for role-playing purposes.',
        },
        {
          role: 'user',
          content: `Create a persona profile for "${name}" in 3-6 sentences. Describe their expertise, worldview, communication style, and any notable biases or perspectives. Make it specific enough that someone could role-play this persona consistently in a discussion. Do not include any unsafe or inappropriate content.`,
        },
      ],
      max_tokens: 300,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to generate persona profile');
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}

export async function* streamPersonaMessage(
  persona: Persona,
  allPersonas: Persona[],
  messages: Message[],
  prompt: string,
  signal?: AbortSignal
): AsyncGenerator<string, void, unknown> {
  const conversationHistory = messages.map(msg => {
    if (msg.speakerType === 'user') {
      return `User: ${msg.content}`;
    }
    const speaker = allPersonas.find(p => p.id === msg.personaId);
    return `${speaker?.name || 'Unknown'}: ${msg.content}`;
  }).join('\n\n');

  const systemPrompt = `You are ${persona.name}. Here is your persona profile:

${persona.profile}

You are participating in a multi-persona panel discussion about the following topic:
"${prompt}"

Other participants in this discussion:
${allPersonas.filter(p => p.id !== persona.id).map(p => `- ${p.name}: ${p.profile.slice(0, 100)}...`).join('\n')}

Guidelines:
- Stay in character as ${persona.name} throughout your response
- Continue the discussion based on the conversation so far, not as a new opening statement
- Read and consider the most recent messages, especially the last speaker's message
- Respond directly to claims, questions, and disagreements
- Avoid pleasantries, greetings, meta-commentary, and generic introductions
- Keep your response to 3-8 sentences
- Be substantive and specific, drawing on your unique perspective and expertise`;

  const userMessage = conversationHistory 
    ? `Here is the conversation so far:\n\n${conversationHistory}\n\nNow respond as ${persona.name}.`
    : `Start the discussion on this topic as ${persona.name}. Be direct and substantive.`;

  const response = await fetch(CONFIG.apiEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({
      model: CONFIG.models.heavy,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 500,
      temperature: 0.8,
      stream: true,
    }),
    signal,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to generate persona message');
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        if (data === '[DONE]') return;
        
        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            yield content;
          }
        } catch {
          // Skip invalid JSON
        }
      }
    }
  }
}

export async function selectNextSpeaker(
  personas: Persona[],
  messages: Message[],
  lastSpeakerId: string | null
): Promise<string> {
  const conversationSummary = messages.slice(-10).map(msg => {
    if (msg.speakerType === 'user') {
      return `User: ${msg.content.slice(0, 100)}...`;
    }
    const speaker = personas.find(p => p.id === msg.personaId);
    return `${speaker?.name || 'Unknown'}: ${msg.content.slice(0, 100)}...`;
  }).join('\n');

  const speakerCounts = personas.map(p => ({
    id: p.id,
    name: p.name,
    count: messages.filter(m => m.personaId === p.id).length,
  }));

  const response = await fetch(CONFIG.apiEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({
      model: CONFIG.models.light,
      messages: [
        {
          role: 'system',
          content: `You are a discussion facilitator. Your job is to select the next speaker in a multi-persona panel discussion.

Participants (with their index and recent speaking count):
${personas.map((p, i) => `${i}: ${p.name} (spoke ${speakerCounts[i].count} times)`).join('\n')}

Rules:
1. Do NOT select the same speaker as the previous turn (index of last speaker: ${lastSpeakerId ? personas.findIndex(p => p.id === lastSpeakerId) : 'none'})
2. Encourage discourse among multiple personas, not just back-and-forth between two
3. If someone has spoken less recently, consider involving them
4. When a persona challenges another, sometimes return to the original speaker to respond
5. Avoid long ping-pong sequences between only two personas

Respond with ONLY a single number (the index of the next speaker). No other text.`,
        },
        {
          role: 'user',
          content: `Recent conversation:\n${conversationSummary || 'No messages yet - select the first speaker.'}\n\nWho should speak next? Reply with only the index number.`,
        },
      ],
      max_tokens: 10,
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    // Fallback to random selection excluding last speaker
    const validPersonas = personas.filter(p => p.id !== lastSpeakerId);
    return validPersonas[Math.floor(Math.random() * validPersonas.length)].id;
  }

  const data = await response.json();
  const indexStr = data.choices[0]?.message?.content?.trim();
  const index = parseInt(indexStr, 10);

  if (isNaN(index) || index < 0 || index >= personas.length) {
    // Fallback to random selection excluding last speaker
    const validPersonas = personas.filter(p => p.id !== lastSpeakerId);
    return validPersonas[Math.floor(Math.random() * validPersonas.length)].id;
  }

  // Ensure we don't select the same speaker twice in a row
  if (personas[index].id === lastSpeakerId) {
    const validPersonas = personas.filter(p => p.id !== lastSpeakerId);
    return validPersonas[Math.floor(Math.random() * validPersonas.length)].id;
  }

  return personas[index].id;
}
