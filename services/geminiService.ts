import { GoogleGenAI } from "@google/genai";
import { Secretary } from '../types';

export const generatePerformanceReport = async (secretaries: Secretary[]): Promise<string> => {
  try {
    const sorted = [...secretaries].sort((a, b) => b.totalPoints - a.totalPoints);
    const top5 = sorted.slice(0, 5);
    const bottom3 = sorted.slice(-3).reverse(); // Last 3

    const prompt = `
      Você é um assistente de análise de dados para o programa "Secretária em Foco" da Unimed.
      Analise os dados abaixo e crie um relatório curto, motivacional e profissional em Markdown.
      
      Estrutura do relatório:
      1. Parabenize o Top 3 atual.
      2. Destaque uma curiosidade ou estatística geral (ex: média de pontos).
      3. Dê uma dica motivacional curta para quem está buscando subir no ranking.

      Dados:
      Top 5 Secretárias: ${JSON.stringify(top5.map(s => ({ name: s.name, points: s.totalPoints })))}
      Total de Participantes: ${secretaries.length}
      
      Não mencione nomes de quem está nas últimas posições, apenas use dados agregados se necessário.
    `;

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Não foi possível gerar o relatório no momento.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Erro ao conectar com a inteligência artificial. Verifique se a chave de API está configurada.";
  }
};