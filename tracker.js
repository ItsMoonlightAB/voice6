const { Client, GatewayIntentBits } = require('discord.js');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config({ path: '.env.local' });

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMembers
  ]
});

const GUILD_ID = '1490026626438660296';
const VC_ID = '1490026627080654902';

async function updateVoiceData() {
  try {
    const guild = await client.guilds.fetch(GUILD_ID);
    const channel = await guild.channels.fetch(VC_ID);

    if (!channel || !channel.isVoiceBased()) return;

    const members = channel.members.map(member => ({
      id: member.user.id,
      username: member.user.username,
      global_name: member.user.globalName,
      avatar_url: member.user.displayAvatarURL({ size: 128 }),
      status: member.presence?.status || 'offline'
    }));

    const outputPath = path.join(process.cwd(), 'vc_data.json');
    const tempPath = path.join(process.cwd(), 'vc_data.tmp.json');

    await fs.writeFile(tempPath, JSON.stringify(members, null, 2));
    await fs.rename(tempPath, outputPath);

    console.log(`[BOT] Updated Voice 6 Data: ${members.length} people connected.`);
  } catch (error) {
    console.error("[BOT] Error updating voice data:", error);
  }
}

client.once('clientReady', () => {
  console.log(`Tracker Bot logged in as ${client.user.tag}`);
  updateVoiceData();
});

client.on('voiceStateUpdate', (oldState, newState) => {
  updateVoiceData();
});

client.login(process.env.DISCORD_BOT_TOKEN);