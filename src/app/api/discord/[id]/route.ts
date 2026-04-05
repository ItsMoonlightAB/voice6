import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = process.env.DISCORD_BOT_TOKEN;

  if (!token) return NextResponse.json({ error: 'Missing Token' }, { status: 500 });

  try {
    const res = await fetch(`https://discord.com/api/v10/users/${id}`, {
      headers: { Authorization: `Bot ${token}` },
      next: { revalidate: 3600 }
    });

    if (!res.ok) return NextResponse.json({ error: 'Discord Error' }, { status: res.status });

    const user = await res.json();
    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}