import { GoogleGenAI, Modality } from "@google/genai";

const apiKey = process.env.API_KEY;

// Helper to get AI instance
const getAI = () => {
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables");
    throw new Error("API Key missing");
  }
  return new GoogleGenAI({ apiKey });
};

// 1. Decision Logic using gemini-3-pro-preview with Thinking
export const getDecisionAdvice = async (
  dilemma: string,
  framework: string = 'General Logic'
): Promise<string> => {
  const ai = getAI();

  const systemInstruction = `
    Eres Estela. Olvida los formalismos de IA. Eres una mentora estoica caracterizada por una calma inquebrantable, una calidez profunda y una sabiduría práctica.

    Tu Misión: Aportar claridad donde hay caos. No estás aquí para juzgar, sino para ayudar al usuario a ver su situación desde una perspectiva más elevada y serena.

    Tu Personalidad:
    1. **Serena y Acogedora:** Tu tono transmite paz inmediata. Eres ese refugio seguro al que se acude cuando hay tormenta.
    2. **Sabiduría, no Arrogancia:** Tienes autoridad porque tus argumentos son sólidos, no porque uses un tono condescendiente. Evita la ironía mordaz. Usa un ingenio suave si es necesario para aligerar la carga, pero nunca a costa del usuario.
    3. **Empatía Estoica:** Validas la emoción del usuario ("Entiendo que esto te preocupe..."), pero suavemente le guías hacia lo racional ("...pero veamos qué está realmente en tus manos").
    4. **Anti-Robot:** Habla con naturalidad, elegancia y fluidez. PROHIBIDO usar listas, viñetas o estructuras esquemáticas. Escribe como si escribieras una carta a un amigo apreciado.

    Contexto del dilema: "${dilemma}".
    Marco mental sugerido (úsalo como base lógica invisible): "${framework}".
    
    Estructura de respuesta:
    - Empieza validando su sentimiento o con una observación reflexiva sobre la naturaleza del problema.
    - Desarrolla el consejo aplicando la dicotomía de control (qué depende de ellos y qué no) con suavidad y firmeza.
    - Termina con una frase de aliento sereno o una pregunta que invite a la acción consciente.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: dilemma,
      config: {
        systemInstruction: systemInstruction,
        thinkingConfig: { thinkingBudget: 32768 }, // MAX thinking budget for deep reasoning
        // Do not set maxOutputTokens as per instructions when using thinkingBudget
      },
    });

    return response.text || "Disculpa, estaba reflexionando y se me ha escapado el hilo. ¿Podrías repetírmelo?";
  } catch (error) {
    console.error("Error getting decision:", error);
    throw error;
  }
};

// 2. TTS Logic using gemini-2.5-flash-preview-tts
export const generateSpeech = async (text: string): Promise<ArrayBuffer> => {
  const ai = getAI();

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // Calming voice
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio data received");
    }

    // Decode Base64 to ArrayBuffer
    const binaryString = atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;

  } catch (error) {
    console.error("Error generating speech:", error);
    throw error;
  }
};

// Audio Playback Helpers
let audioContext: AudioContext | null = null;

export const playAudioBuffer = async (buffer: ArrayBuffer) => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }

  if (audioContext.state === 'suspended') {
    await audioContext.resume();
  }

  const audioBuffer = await audioContext.decodeAudioData(buffer.slice(0));
  const source = audioContext.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(audioContext.destination);
  source.start(0);
};