import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    let voiceMembers = [];
    try {
      const filePath = path.join(process.cwd(), 'vc_data.json');
      const fileData = await fs.readFile(filePath, 'utf8');
      if (fileData) {
        voiceMembers = JSON.parse(fileData);
      }
    } catch (e) {
      console.warn("vc_data.json not found or parsing failed. Using empty array.");
    }

    const [mcRes, sRes] = await Promise.all([
      fetch("https://api.mcsrvstat.us/3/voice6.aternos.me", { next: { revalidate: 30 } }),
      fetch("https://discordstatus.com/api/v2/summary.json", { next: { revalidate: 60 } })
    ]);

    const mcData = await mcRes.json().catch(() => ({}));
    const sData = await sRes.json().catch(() => ({}));

    console.log(`Online: ${mcData.online}`);

    const isActuallyOnline = mcData.online === true;

    return NextResponse.json({
      voiceMembers: voiceMembers,
      mcStatus: {
        online: isActuallyOnline,
        players: isActuallyOnline ? (mcData.players?.online || 0) : 0
      },
      discordWeather: {
        indicator: sData.status?.indicator || "none",
        description: sData.status?.description || "Operational"
      }
    });
  } catch (error) {
    console.error("Internal Proxy Error:", error);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}