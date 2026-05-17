require('dotenv').config();

const {
Client,
GatewayIntentBits,
EmbedBuilder,
ActionRowBuilder,
ButtonBuilder,
ButtonStyle,
PermissionsBitField,
SlashCommandBuilder,
ChannelType,
Events
} = require('discord.js');

const fs = require('fs');
const config = require('./config.json');

const client = new Client({
intents: [
GatewayIntentBits.Guilds,
GatewayIntentBits.GuildMessages,
GatewayIntentBits.MessageContent,
GatewayIntentBits.GuildMembers
]
});

let database = {};

if (fs.existsSync('./database.json')) {
database = JSON.parse(fs.readFileSync('./database.json'));
}

function saveDB(){
fs.writeFileSync('./database.json', JSON.stringify(database, null, 2));
}

client.once('ready', async () => {

console.log(`${client.user.tag} ONLINE`);

const commands = [

new SlashCommandBuilder()
.setName('setup-ticket')
.setDescription('Sistema de tickets'),

new SlashCommandBuilder()
.setName('setup-registro')
.setDescription('Sistema de registro'),

new SlashCommandBuilder()
.setName('setup-avaliacao')
.setDescription('Sistema staff'),

new SlashCommandBuilder()
.setName('setup-anuncio')
.setDescription('Sistema anúncio'),

new SlashCommandBuilder()
.setName('painel-premium')
.setDescription('Painel premium'),

new SlashCommandBuilder()
.setName('gerarkey')
.setDescription('Gerar key')
.addStringOption(option =>
option.setName('key')
.setDescription('Digite uma key')
.setRequired(true)
),

new SlashCommandBuilder()
.setName('ativarkey')
.setDescription('Ativar premium')
.addStringOption(option =>
option.setName('key')
.setDescription('Digite sua key')
.setRequired(true)
)

].map(cmd => cmd.toJSON());

await client.application.commands.set(commands);

});

client.on(Events.InteractionCreate, async interaction => {

if(interaction.isChatInputCommand()){

if(!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)){
return interaction.reply({
content:'Sem permissão.',
ephemeral:true
});
}

if(interaction.commandName === 'setup-ticket'){

const embed = new EmbedBuilder()
.setTitle('🎫 CENTRAL DE TICKETS')
.setDescription('Clique abaixo para abrir ticket.')
.setImage(config.banner_ticket)
.setColor('#8a2be2');

const row = new ActionRowBuilder().addComponents(
new ButtonBuilder()
.setCustomId('ticket')
.setLabel('Abrir Ticket')
.setStyle(ButtonStyle.Success)
);

interaction.channel.send({
embeds:[embed],
components:[row]
});

interaction.reply({
content:'Sistema enviado.',
ephemeral:true
});
}

if(interaction.commandName === 'setup-registro'){

const embed = new EmbedBuilder()
.setTitle('📋 REGISTRO')
.setDescription('Clique abaixo para registrar-se.')
.setImage(config.banner_registro)
.setColor('#00ffff');

const row = new ActionRowBuilder().addComponents(
new ButtonBuilder()
.setCustomId('registro')
.setLabel('Registrar')
.setStyle(ButtonStyle.Primary)
);

interaction.channel.send({
embeds:[embed],
components:[row]
});

interaction.reply({
content:'Sistema criado.',
ephemeral:true
});
}

if(interaction.commandName === 'setup-avaliacao'){

const embed = new EmbedBuilder()
.setTitle('⭐ AVALIAÇÃO STAFF')
.setDescription('Avalie nossa staff.')
.setImage(config.banner_staff)
.setColor('#ffff00');

const row = new ActionRowBuilder().addComponents(
new ButtonBuilder()
.setCustomId('avaliacao')
.setLabel('Avaliar')
.setStyle(ButtonStyle.Secondary)
);

interaction.channel.send({
embeds:[embed],
components:[row]
});

interaction.reply({
content:'Sistema enviado.',
ephemeral:true
});
}

if(interaction.commandName === 'setup-anuncio'){

const embed = new EmbedBuilder()
.setTitle('📢 ANÚNCIOS')
.setDescription('Sistema profissional anúncios.')
.setImage(config.banner_anuncio)
.setColor('#0099ff');

interaction.channel.send({
embeds:[embed]
});

interaction.reply({
content:'Anúncio enviado.',
ephemeral:true
});
}

if(interaction.commandName === 'painel-premium'){

const embed = new EmbedBuilder()
.setTitle('💎 GROUP MANAGER PREMIUM')
.setDescription(`
💰 R$10 Mensal

✅ Sistema Ticket
✅ Sistema Staff
✅ Sistema Registro
✅ Sistema Logs
✅ Sistema Premium
✅ Sistema Multi Servidores

PIX:
${process.env.PIX}
`)
.setColor('#ffd700');

const row = new ActionRowBuilder().addComponents(
new ButtonBuilder()
.setCustomId('comprar')
.setLabel('Comprar Agora')
.setStyle(ButtonStyle.Success)
);

interaction.channel.send({
embeds:[embed],
components:[row]
});

interaction.reply({
content:'Painel enviado.',
ephemeral:true
});
}

if(interaction.commandName === 'gerarkey'){

if(interaction.user.id !== process.env.OWNER_ID){
return interaction.reply({
content:'Somente fundador.',
ephemeral:true
});
}

const key = interaction.options.getString('key');

if(!database.keys) database.keys = [];

database.keys.push(key);

saveDB();

interaction.reply({
content:`Key criada: ${key}`,
ephemeral:true
});
}

if(interaction.commandName === 'ativarkey'){

const key = interaction.options.getString('key');

if(!database.keys || !database.keys.includes(key)){
return interaction.reply({
content:'Key inválida.',
ephemeral:true
});
}

if(!database.guilds) database.guilds = {};

database.guilds[interaction.guild.id] = {
premium:true
};

saveDB();

interaction.reply({
content:'Premium ativado.',
ephemeral:true
});
}
}

if(interaction.isButton()){

if(interaction.customId === 'ticket'){

const canal = await interaction.guild.channels.create({
name:`ticket-${interaction.user.username}`,
type:ChannelType.GuildText
});

canal.send(`Olá ${interaction.user}`);

interaction.reply({
content:`Ticket criado: ${canal}`,
ephemeral:true
});
}

if(interaction.customId === 'registro'){

const cargo = interaction.guild.roles.cache.find(
r => r.name === 'Membro'
);

if(cargo){
await interaction.member.roles.add(cargo);
}

interaction.reply({
content:'Registrado com sucesso.',
ephemeral:true
});
}

if(interaction.customId === 'comprar'){

const canal = await interaction.guild.channels.create({
name:`compra-${interaction.user.username}`,
type:ChannelType.GuildText
});

canal.send(`
Olá ${interaction.user}

Envie comprovante PIX.
`);

interaction.reply({
content:'Ticket compra criado.',
ephemeral:true
});
}
}
});

client.login(process.env.TOKEN);