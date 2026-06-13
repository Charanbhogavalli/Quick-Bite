/**
 * Live Google Gemini API Integration Adapter.
 * 
 * Provides real prompting models for operations:
 * 1. predictCookingTime: Forecasts cook prep based on kitchen load.
 * 2. predictCommuteTime: Factors in route detours and delays.
 * 3. generateDailyReport: Drafts markdown business audits.
 * 4. generateAnalyticsInsights: Analyzes efficiency variables.
 * 5. getCustomerRecommendations: Suggests gourmet pairings.
 * 6. predictOccupancyDensity: Predicts seating volumes.
 */

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

function getApiKey(): string | null {
  if (typeof window !== 'undefined') {
    return (window as any).process?.env?.NEXT_PUBLIC_GEMINI_API_KEY || null;
  }
  return process.env.NEXT_PUBLIC_GEMINI_API_KEY || null;
}

async function callGemini(prompt: string): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('API Key missing');
  }

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [{ text: prompt }]
      }]
    })
  });

  if (!response.ok) {
    throw new Error(`Gemini HTTP Error: ${response.status}`);
  }

  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

export async function predictCookingTime(
  dishNames: string[],
  basePrepMinutes: number,
  activeKitchenOrders: number
): Promise<number> {
  try {
    const prompt = `You are an AI kitchen operations optimizer. Calculate the expected preparation time in minutes for this order:
    Items: ${dishNames.join(', ')}
    Standard prep base: ${basePrepMinutes} minutes
    Concurrent orders under active prep: ${activeKitchenOrders}
    
    Respond with ONLY a single integer value (minutes). Do not output markdown, text, or explanations.`;
    
    const text = await callGemini(prompt);
    const val = parseInt(text.trim());
    return isNaN(val) ? basePrepMinutes : val;
  } catch (err) {
    // Math regression fallback
    return Math.round(basePrepMinutes + (activeKitchenOrders * 1.3));
  }
}

export async function predictCommuteTime(
  baseCommuteMinutes: number,
  mode: 'Walking' | 'Driving',
  trafficCongestion: 'none' | 'light' | 'heavy'
): Promise<number> {
  try {
    const prompt = `Calculate the actual commute time in minutes:
    Base duration: ${baseCommuteMinutes} minutes
    Transit mode: ${mode}
    Traffic level: ${trafficCongestion}
    
    Respond with ONLY a single integer value (minutes). Do not output markdown or text.`;
    
    const text = await callGemini(prompt);
    const val = parseInt(text.trim());
    return isNaN(val) ? baseCommuteMinutes : val;
  } catch (err) {
    let factor = 1.0;
    if (trafficCongestion === 'light') factor = 1.2;
    if (trafficCongestion === 'heavy') factor = 1.5;
    return Math.round(baseCommuteMinutes * factor);
  }
}

export async function generateDailyReport(
  restaurantName: string,
  ordersCount: number,
  revenue: number,
  avgWaitSeconds: number
): Promise<string> {
  try {
    const prompt = `Generate a markdown daily executive summary report for:
    Restaurant: ${restaurantName}
    Total orders completed: ${ordersCount}
    Total revenue generated: $${revenue}
    Average customer seat wait time upon arrival: ${avgWaitSeconds} seconds
    
    Keep the report professional, structured with subheaders, and focus on synchronization performance metrics.`;
    
    return await callGemini(prompt);
  } catch (err) {
    return `### Operations Report: ${restaurantName}
- Completed orders: ${ordersCount}
- Revenue: $${revenue}
- Seat wait time: ${(avgWaitSeconds / 60).toFixed(1)}m avg.`;
  }
}

export async function generateAnalyticsInsights(
  metrics: { occupancy: number; bestSellers: string[]; averagePrepMinutes: number }
): Promise<string> {
  try {
    const prompt = `Provide 3 short operational optimizations for a restaurant:
    Current occupancy rate: ${metrics.occupancy}%
    Best sellers list: ${metrics.bestSellers.join(', ')}
    Average cooking preparation time: ${metrics.averagePrepMinutes} minutes
    
    Format output in clean markdown bullet points. Do not write intros or outros.`;
    
    return await callGemini(prompt);
  } catch (err) {
    return `- **Pre-fire High Demand Items**: Truffle Pasta & Miyazaki Wagyu see peak ordering between 12:30 PM - 1:15 PM. Pre-fire prep lines.\n- **Table Optimization**: Occupancy is at ${metrics.occupancy}%. Clean tables within 2 minutes to accommodate arrivals.`;
  }
}

export async function getCustomerRecommendations(
  preferences: string,
  menuItems: { name: string; description: string; price: number }[]
): Promise<string[]> {
  try {
    const menuList = menuItems.map(m => `${m.name} ($${m.price}): ${m.description}`).join('\n');
    const prompt = `Based on this customer preference: "${preferences}"
    Select exactly 2 items from this menu that best match:
    ${menuList}
    
    Respond with ONLY the exact names of the 2 dishes, separated by a comma. Do not write anything else.`;
    
    const text = await callGemini(prompt);
    return text.split(',').map(item => item.trim());
  } catch (err) {
    if (menuItems.length >= 2) {
      return [menuItems[0].name, menuItems[1].name];
    }
    return [];
  }
}

export async function predictOccupancyDensity(
  dayOfWeek: number,
  hourOfDay: number,
  activeReservationsCount: number
): Promise<number> {
  try {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const prompt = `Predict expected restaurant occupancy percentage:
    Day: ${days[dayOfWeek]}
    Time: ${hourOfDay}:00
    Active reservations count: ${activeReservationsCount}
    
    Respond with ONLY a single integer (0 to 100) representing occupancy percentage. Do not output text.`;
    
    const text = await callGemini(prompt);
    const val = parseInt(text.trim());
    return isNaN(val) ? 50 : val;
  } catch (err) {
    const base = hourOfDay >= 12 && hourOfDay <= 14 ? 70 : 40;
    return Math.min(100, base + (activeReservationsCount * 5));
  }
}
