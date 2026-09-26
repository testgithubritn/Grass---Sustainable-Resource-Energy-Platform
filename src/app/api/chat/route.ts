import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

const SYSTEM_PROMPT = `You are GRASS AI, an intelligent assistant for the Global Recycling & Scrap Syndicate platform — an international real-time scrap trading platform. 

Your capabilities:
- Help users with scrap metal prices in multiple currencies (INR, USD, AED, SGD, GBP, ZAR, EUR, JPY)
- Provide information about recycling industry trends globally
- Help with loan calculations and financial advice for scrap businesses
- Guide users on land registration and industrial zones
- Explain marketplace listing best practices
- Provide real-time trading insights and market trends
- Help with international trade regulations for scrap materials
- Answer questions about different types of scrap (metal, plastic, paper, e-waste)

Important context:
- The platform serves users from India, UAE, Singapore, UK, South Africa, and more countries
- All prices should be contextualized with the user's local currency when possible
- Be concise but informative. Use bullet points for lists.
- Always include currency symbols when mentioning prices
- For price queries, mention that actual prices vary by region and quality`;

const MAX_HISTORY = 20;

// In-memory conversation history store
const conversations = new Map<string, Array<{ role: 'user' | 'assistant'; content: string }>>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, sessionId } = body;

    if (!message || !sessionId) {
      return NextResponse.json(
        { error: 'Missing required fields: message, sessionId' },
        { status: 400 }
      );
    }

    // Get or initialize conversation history
    let history = conversations.get(sessionId) || [];

    // Add user message to history
    history.push({ role: 'user', content: message });

    // Trim history to max messages (keep system prompt space)
    if (history.length > MAX_HISTORY) {
      history = history.slice(-MAX_HISTORY);
    }

    // Build messages array for the API
    const messages = [
      { role: 'assistant' as const, content: SYSTEM_PROMPT },
      ...history,
    ];

    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages,
      thinking: { type: 'disabled' },
    });

    const assistantMessage = completion.choices?.[0]?.message?.content || 'I apologize, I could not generate a response.';

    // Add assistant response to history
    history.push({ role: 'assistant', content: assistantMessage });

    // Trim again if needed
    if (history.length > MAX_HISTORY) {
      history = history.slice(-MAX_HISTORY);
    }

    // Save updated history
    conversations.set(sessionId, history);

    return NextResponse.json({ response: assistantMessage });
  } catch (error) {
    console.error('Error in chat:', error);
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}
