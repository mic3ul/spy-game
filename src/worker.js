const API = (token) => "https://api.telegram.org/bot" + token + "/";
const JOIN_WINDOW_MS = 120000;
const VOTE_WINDOW_MS = 60000;
const DISCUSSION_WINDOW_MS = 300000;
const LOCATIONS = [
  { name: "سوق واقف", clue: "ممرات ضيقة وروائح العود والتوابل وأصوات الباعة." },
  { name: "كتارا", clue: "مكان يجمع الفن والثقافة والبحر في مساحة واحدة." },
  { name: "مشيرب", clue: "عمارة حديثة بتفاصيل تستلهم قلب المدينة القديم." },
  { name: "كورنيش الدوحة", clue: "أفق المدينة ينعكس على الماء، والناس تمشي قرب الخليج." },
  { name: "متحف الفن الإسلامي", clue: "مبنى هندسي بارز تحيط به إطلالة مفتوحة على المدينة." },
  { name: "اللؤلؤة", clue: "مراسي يخوت ومقاهٍ وواجهات بحرية راقية." },
  { name: "مطار حمد الدولي", clue: "حقائب، بوابات سفر، وإعلانات رحلات لا تتوقف." },
  { name: "سوق الذهب", clue: "واجهات لامعة ومحلات صغيرة وحركة لا تهدأ." },
  { name: "مجلس قطري", clue: "قهوة عربية وحديث هادئ وضيافة لها أصولها." },
  { name: "استراحة برية", clue: "ليل هادئ، رمال، وشاي على الجمر بعيداً عن الزحام." },
  { name: "ميناء الدوحة القديم", clue: "قوارب ملوّنة وممشى ومبانٍ تراثية قرب البحر." },
  { name: "مكتبة قطر الوطنية", clue: "رفوف واسعة ومساحات للقراءة والبحث." },
  { name: "حديقة الأكسجين", clue: "مسارات خضراء وظلال وممرات للمشي." },
  { name: "استاد لوسيل", clue: "مدرجات ضخمة وليالٍ تشتعل فيها الهتافات." },
  { name: "محمية طبيعية", clue: "طيور وماء ونباتات، والهدوء جزء من المكان." }
];
const SCENES = [
  "وصل ظرف بلا اسم إلى طاولة المجلس. داخله صورة ممزقة وموعد مكتوب بالحبر الأزرق.",
  "انقطعت الإضاءة لثوانٍ. حين عادت، اختفت بطاقة الدخول من جيب أحد الموجودين.",
  "وصلت رسالة صوتية قصيرة: «لا تثق بأول شخص يسألك عن المكان».",
  "أحد الحاضرين يعرف تفصيلاً لم يُذكر أمام المجموعة. من أين عرفه؟",
  "تبدّل ترتيب المقاعد قبل بداية الاجتماع، وبقي مقعد واحد خالياً.",
  "رُصد اتصال غريب قبل دقائق من بدء المهمة. صاحب الهاتف ينكر أنه اتصل بأحد."
];
const MISSIONS = [
  "حاول أن تجعل شخصين يختلفان على تفصيل صغير دون أن تلفت الانتباه.",
  "اسأل سؤالاً يبدو عابراً، لكن لا تكرر السؤال نفسه.",
  "أجب عن الأسئلة بثقة، ولا تكن أول من يتكلم في كل مرة.",
  "اذكر تفصيلاً حسياً عن المكان من غير أن تسميه مباشرة.",
  "غيّر الموضوع مرة واحدة بطريقة طبيعية."
];
const PHOTO_QUERIES = {
  "سوق واقف": "Souq Waqif Doha Qatar",
  "كتارا": "Katara Cultural Village Doha Qatar",
  "مشيرب": "Msheireb Downtown Doha Qatar",
  "كورنيش الدوحة": "Doha Corniche Qatar",
  "متحف الفن الإسلامي": "Museum of Islamic Art Doha Qatar",
  "اللؤلؤة": "The Pearl Qatar Doha",
  "مطار حمد الدولي": "Hamad International Airport Qatar",
  "سوق الذهب": "Gold Souq Doha Qatar",
  "مجلس قطري": "Qatari majlis traditional interior",
  "استراحة برية": "Qatar desert camp dunes photography",
  "ميناء الدوحة القديم": "Old Doha Port Qatar",
  "مكتبة قطر الوطنية": "Qatar National Library building",
  "حديقة الأكسجين": "Oxygen Park Education City Qatar",
  "استاد لوسيل": "Lusail Stadium Qatar",
  "محمية طبيعية": "Qatar nature reserve mangroves"
};

async function tg(env, method, body) {
  const response = await fetch(API(env.BOT_TOKEN) + method, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!data.ok) console.error("Telegram API error", method, data.description);
  return data;
}
const SPY_GIF = "https://media.giphy.com/media/3o85xy2tfBPyvJ1d3G/giphy.gif";
async function sendAnimated(env, chatId, caption, extra = {}) {
  return tg(env, "sendAnimation", { chat_id: chatId, animation: SPY_GIF, caption, ...extra });
}
async function getBotUsername(env) {
  const me = await tg(env, "getMe", {});
  return me && me.ok && me.result && me.result.username ? me.result.username : null;
}
async function say(env, chatId, text, extra = {}) {
  return tg(env, "sendMessage", { chat_id: chatId, text, ...extra });
}
async function answerCallback(env, id, text) {
  return tg(env, "answerCallbackQuery", { callback_query_id: id, text });
}
function isDeveloper(user) { return String(user && user.username || "").toLowerCase() === "atf_v"; }
async function helpKeyboard(env) { const keyboard = await commandKeyboard(env); keyboard.inline_keyboard.push([{ text: "👨‍💻 المطور @ATF_V", url: "https://t.me/ATF_V" }]); return keyboard; }
async function commandKeyboard(env) {
  const username = await getBotUsername(env);
  const startButton = username
    ? { text: "▶️ Start", url: "https://t.me/" + username + "?start=spy" }
    : { text: "▶️ Start", callback_data: "cmd:/start" };
  return {
    inline_keyboard: [
      [startButton, { text: "❔ Help", callback_data: "cmd:/spy_help" }],
      [{ text: "🗂️ New Game", callback_data: "cmd:/spy_startgame" }, { text: "🕵️ Join", callback_data: "cmd:/spy_join" }],
      [{ text: "🔐 Begin", callback_data: "cmd:/spy_begin" }, { text: "👥 Players", callback_data: "cmd:/spy_players" }],
      [{ text: "🗳️ Vote", callback_data: "cmd:/spy_vote" }, { text: "📷 Photo", callback_data: "cmd:/spy_photo" }],
      [{ text: "📁 End Game", callback_data: "cmd:/spy_endgame" }, { text: "🎯 Guess", callback_data: "cmd:/spy_guess" }]
    ]
  };
}
function mention(user) {
  return user.username ? "@" + user.username : (user.first_name || "لاعب");
}
function commandName(text = "") {
  return text.trim().split(/\s+/)[0].split("@")[0].toLowerCase();
}
async function getRoom(env, chatId) {
  return env.DB.prepare("SELECT * FROM spy_rooms WHERE chat_id = ?").bind(String(chatId)).first();
}
async function getPlayers(env, chatId) {
  const result = await env.DB.prepare("SELECT * FROM spy_players WHERE chat_id = ? ORDER BY joined_at ASC").bind(String(chatId)).all();
  return result.results || [];
}
async function removeVotes(env, chatId) {
  await env.DB.prepare("DELETE FROM spy_votes WHERE chat_id = ?").bind(String(chatId)).run();
}
async function resetRoom(env, chatId) {
  await env.DB.prepare("DELETE FROM spy_votes WHERE chat_id = ?").bind(String(chatId)).run();
  await env.DB.prepare("DELETE FROM spy_players WHERE chat_id = ?").bind(String(chatId)).run();
  await env.DB.prepare("DELETE FROM spy_rooms WHERE chat_id = ?").bind(String(chatId)).run();
}
function isGroup(message) {
  return message.chat && (message.chat.type === "group" || message.chat.type === "supergroup");
}
async function handleMessage(env, message) {
  const text = message.text || "";
  const cmd = commandName(text);
  const chatId = String(message.chat.id);
  const user = message.from || {};
  const userId = String(user.id);

  if (cmd === "/spy_guess" && !isGroup(message)) {
    const guess = text.replace(/^\/spy_guess(?:@\w+)?\s*/i, "").trim();
    const room = await env.DB.prepare("SELECT * FROM spy_rooms WHERE spy_player_id=? AND status='guessing' ORDER BY created_at DESC LIMIT 1").bind(userId).first();
    if (!room) return say(env, chatId, "ما عندك تخمين مفتوح حالياً. لازم ينكشف دورك أولاً حتى تحصل على فرصة أخيرة.");
    if (!guess) return say(env, chatId, "اكتب تخمينك بعد الأمر، مثال: /spy_guess سوق واقف");
    const normalize = value => String(value).replace(/[\u064B-\u065F\u0670]/g, "").replace(/[إأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim().toLowerCase();
    const correct = normalize(guess) === normalize(room.location);
    await env.DB.prepare("UPDATE spy_rooms SET status='ended' WHERE chat_id=?").bind(room.chat_id).run();
    await say(env, room.chat_id, correct
      ? "🕶️ الجاسوس خطف الفوز في اللحظة الأخيرة! خمن الموقع الصحيح: " + room.location + ".\nملف 017 أُغلق."
      : "🛡️ حتى بعد انكشافه، أخفق الجاسوس في التخمين. الفريق يفوز!\nالموقع الصحيح: " + room.location + ".\nملف 017 أُغلق.");
    return say(env, chatId, correct ? "إجابة صحيحة. فزت بالملف." : "تخمين غير صحيح. انتهت فرصتك.");
  }

  if (cmd === "/start" && !isGroup(message)) {
    return sendAnimated(env, chatId,
      "🕵️ أهلاً بك في العمليات السرّية.\n\n" +
      "هناك جاسوس بينكم، ومهمتك كشفه قبل أن يكتشفكم. لا تثق بالمظاهر؛ كل إجابة قد تكون دليلاً وكل سؤال قد يفضح صاحبه.\n\n" +
      "أضفني إلى مجموعتك وافتح ملفاً جديداً من الأزرار أدناه. افتح هذه المحادثة واضغط Start حتى تصلك بطاقتك السرّية.\n\n" +
      "اختر أمراً من لوحة العمليات:",
      { reply_markup: await commandKeyboard(env) }
    );
  }
  if (cmd === "/spy_help") {
    return say(env, chatId,
      "🕵️ دليل العمليات السرّية\n\n" +
      "استخدم الأزرار للوصول إلى أوامر البوت:\n" +
      "🗂️ New Game — فتح ملف في المجموعة\n🕵️ Join — الانضمام للمهمة\n🔐 Begin — بدء الجولة (4 لاعبين على الأقل)\n👥 Players — قائمة المشاركين\n🗳️ Vote — فتح التصويت بعد النقاش\n📁 End Game — إغلاق الملف\n📷 Photo — عرض صورة مرتبطة بموقع المهمة\n🎯 Guess — إرسال تخمينك في الخاص بصيغة /spy_guess اسم الموقع\n\n" +
      "كل اللاعبين يعرفون الموقع السري ما عدا الجاسوس. اسألوا بعض أسئلة غير مباشرة، ثم صوّتوا على الشخص الذي تشكون فيه. الجاسوس يفوز إذا بقي مجهولاً أو خمن الموقع بشكل صحيح.\n\n" +
      "مهم: لازم كل لاعب يفتح البوت بالخاص ويضغط Start قبل توزيع الأدوار.",
      { reply_markup: await helpKeyboard(env) }
    );
  }
  if (!isGroup(message)) {
    if (cmd === "/spy_photo") return sendRealPhoto(env, chatId, null);
    return say(env, chatId, "هلا والله! افتح المجموعة وابدأ بـ /spy_startgame، ولا تنسَ تضغط /start هنا عشان توصلك بطاقتك السرّية.");
  }

  if (cmd === "/spy_startgame") {
    const existing = await getRoom(env, chatId);
    if (existing && existing.status !== "ended" && existing.status !== "closed") {
      return say(env, chatId, "فيه ملف مفتوح بالفعل. خلّصوا الجولة أو استخدموا /spy_endgame أول.");
    }
    await resetRoom(env, chatId);
    await env.DB.prepare("INSERT INTO spy_rooms (chat_id, title, host_id, status, round, created_at, join_deadline) VALUES (?, ?, ?, 'waiting', 1, ?, ?)")
      .bind(chatId, message.chat.title || "المجموعة", userId, Date.now(), Date.now() + JOIN_WINDOW_MS).run();
    const keyboard = await commandKeyboard(env);
    return sendAnimated(env, chatId,
      "╭━━━ ملف سري رقم 017 ━━━╮\n╰━━━━━━━━━━━━━━━━━━╯\n\n" +
      "ورد بلاغ عن تسريب معلومة من اجتماع مغلق. أحد الموجودين ليس كما يدّعي.\n\n" +
      "اضغط Join للانضمام إلى الملف، أو Start لفتح البوت بالخاص وتفعيل استقبال بطاقتك السرّية. تحتاجون 4 لاعبين على الأقل.\n" +
      "مهلة التسجيل دقيقتان. بعد انتهائها تبدأ الجولة تلقائياً إذا اكتمل العدد (4 لاعبين)، وإلا يُغلق الملف.\n" +
      "بعد الضغط على Start، اضغط Start داخل المحادثة الخاصة أيضاً.",
      { reply_markup: keyboard }
    );
  }
  if (cmd === "/spy_join") return joinPlayer(env, chatId, user);
  if (cmd === "/spy_players") {
    const players = await getPlayers(env, chatId);
    if (!players.length) return say(env, chatId, "ما فيه أحد انضم للملف للحين. استخدموا /spy_join.");
    return say(env, chatId, "👥 فريق الملف:\n" + players.map((p, i) => (i + 1) + ". " + p.first_name + (p.alive ? "" : " — خرج من الجولة")).join("\n"));
  }
  if (cmd === "/spy_begin") return beginGame(env, chatId, user);
  if (cmd === "/spy_vote") return openVote(env, chatId);
  if (cmd === "/spy_endgame") {
    const room = await getRoom(env, chatId);
    if (!room) return say(env, chatId, "ما فيه ملف مفتوح.");
    if (!isDeveloper(user) && String(room.host_id) !== userId) return say(env, chatId, "هذا الأمر للمطور @ATF_V أو لمن فتح الجولة فقط.");
    await resetRoom(env, chatId);
    return say(env, chatId, "🛑 تم إنهاء الجولة وإغلاق الملف بواسطة " + (isDeveloper(user) ? "المطور @ATF_V" : "منشئ الجولة") + ". يمكنكم فتح جولة جديدة باستخدام /spy_startgame.");
  }
  if (cmd === "/spy_photo") return sendRealPhoto(env, chatId, await getRoom(env, chatId));
  return null;
}
async function joinPlayer(env, chatId, user) {
  const room = await getRoom(env, chatId);
  if (!room || room.status !== "waiting") return say(env, chatId, "ما فيه ملف ينتظر لاعبين. افتحوا ملفاً جديداً بـ /spy_startgame.");
  if (room.join_deadline && Date.now() >= room.join_deadline) {
    const currentPlayers = await getPlayers(env, chatId);
    if (currentPlayers.length >= 4) {
      await say(env, chatId, "⏱️ انتهى التسجيل واكتمل العدد. تبدأ الجولة الآن.");
      return beginGame(env, chatId, null, true);
    }
    await env.DB.prepare("UPDATE spy_rooms SET status='closed' WHERE chat_id=? AND status='waiting'").bind(chatId).run();
    return say(env, chatId, "انتهت مهلة التسجيل ولم يكتمل الحد الأدنى. أُغلق الملف.");
  }
  const userId = String(user.id);
  const existing = await env.DB.prepare("SELECT user_id FROM spy_players WHERE chat_id = ? AND user_id = ?").bind(chatId, userId).first();
  if (existing) return say(env, chatId, "أنت مسجل معنا بالفعل يا " + mention(user) + ".");
  await env.DB.prepare("INSERT INTO spy_players (chat_id, user_id, username, first_name, joined_at, role, alive) VALUES (?, ?, ?, ?, ?, 'pending', 1)")
    .bind(chatId, userId, user.username || "", user.first_name || "لاعب", Date.now()).run();
  const players = await getPlayers(env, chatId);
  return say(env, chatId, "تم تسجيل " + mention(user) + " في الملف. عدد الفريق: " + players.length + " لاعب.");
}
async function beginGame(env, chatId, user, fromTimer = false) {
  const room = await getRoom(env, chatId);
  if (!room || room.status !== "waiting") return say(env, chatId, "افتحوا ملفاً جديداً أولاً بـ /spy_startgame.");
  if (!fromTimer && user && String(room.host_id) !== String(user.id) && !isDeveloper(user)) return say(env, chatId, "بدء الجولة متاح لمنشئ الملف أو المطور فقط.");
  if (!fromTimer && room.join_deadline && Date.now() >= room.join_deadline) return say(env, chatId, "انتهت مهلة التسجيل. انتظر بدء الجولة التلقائي أو افتح ملفاً جديداً.");
  const players = await getPlayers(env, chatId);
  if (players.length < 4) return say(env, chatId, "نحتاج 4 لاعبين على الأقل عشان تبدأ اللعبة. الموجودون: " + players.length + ".");
  const location = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
  const spy = players[Math.floor(Math.random() * players.length)];
  const scene = SCENES[Math.floor(Math.random() * SCENES.length)];
  const mission = MISSIONS[Math.floor(Math.random() * MISSIONS.length)];
  await env.DB.prepare("UPDATE spy_rooms SET status='playing', location=?, spy_player_id=?, scene=?, mission=?, join_deadline=NULL, discussion_deadline=? WHERE chat_id=?")
    .bind(location.name, spy.user_id, scene, mission, Date.now() + DISCUSSION_WINDOW_MS, chatId).run();
  for (const player of players) {
    const isSpy = player.user_id === spy.user_id;
    const privateText = isSpy
      ? "🕶️ بطاقتك السرّية\nأنت الجاسوس. لا تعرف الموقع. استنتج المكان من كلام الآخرين، واندسّ بينهم من غير ما تنكشف.\n\nمهمتك الخاصة: " + mission + "\n\nتقدر تفوز إذا لم يصوت عليك الفريق، أو إذا خمنت الموقع الصحيح عند نهاية الجولة."
      : "🪪 بطاقتك السرّية\nالموقع: " + location.name + "\n\nوصف الملف: " + location.clue + "\n\nمهمتك الخاصة: " + mission + "\n\nلا تذكر اسم الموقع مباشرة. اسأل أسئلة ذكية واكشف الجاسوس.";
    const dm = await say(env, player.user_id, privateText);
    if (!dm || !dm.ok) {
      await say(env, chatId, "تنبيه: تعذر إرسال بطاقة أحد اللاعبين بالخاص. على كل لاعب فتح البوت والضغط /start، ثم أعيدوا فتح ملف جديد.");
      await resetRoom(env, chatId);
      return;
    }
  }
  return say(env, chatId,
    "🔒 أُغلق الظرف وبدأت المهمة.\n\n" + scene + "\n\n" +
    "عندكم 5 دقائق للنقاش. بعدها يُفتح التصويت تلقائياً لمدة دقيقة. لا تذكروا الموقع صراحة. اسألوا عن تفاصيل التجربة، لا عن الاسم.\n" +
    "بعد النقاش استخدموا /spy_vote لبدء التصويت. الجاسوس، لا تتسرع."
  );
}
async function openVote(env, chatId) {
  const room = await getRoom(env, chatId);
  if (!room || room.status !== "playing") return say(env, chatId, "ما فيه جولة نشطة للتصويت.");
  const players = (await getPlayers(env, chatId)).filter(p => p.alive);
  if (players.length < 3) return say(env, chatId, "عدد اللاعبين ما يكفي للتصويت.");
  await removeVotes(env, chatId);
  await env.DB.prepare("UPDATE spy_rooms SET status='voting', vote_deadline=? WHERE chat_id=?").bind(Date.now() + VOTE_WINDOW_MS, chatId).run();
  const keyboard = { inline_keyboard: players.map(p => [{ text: "🔎 " + p.first_name, callback_data: "vote:" + p.user_id }]) };
  return sendAnimated(env, chatId, "🗳️ لحظة الحسم. لديك دقيقة واحدة للتصويت. اختَر الشخص الذي تشك أنه الجاسوس. تصويتك سري:", { reply_markup: keyboard });
}
async function handleCallback(env, query) {
  const data = query.data || "";
  const message = query.message;
  if (!message) return answerCallback(env, query.id, "افتح اللعبة من المجموعة.");
  const chatId = String(message.chat.id);
  const user = query.from || {};
  if (data.startsWith("cmd:")) {
    const command = data.slice(4);
    await answerCallback(env, query.id, "تم تنفيذ الأمر");
    if (command === "/spy_guess") {
      return say(env, chatId, "🎯 أرسل تخمينك في المحادثة الخاصة مع البوت هكذا: /spy_guess اسم الموقع");
    }
    return handleMessage(env, {
      ...message,
      text: command,
      from: user
    });
  }
  if (data === "join") {
    await answerCallback(env, query.id, "تم فتح التسجيل");
    return joinPlayer(env, chatId, user);
  }
  if (data.startsWith("vote:")) {
    const room = await getRoom(env, chatId);
    if (!room || room.status !== "voting") return answerCallback(env, query.id, "التصويت غير مفتوح.");
    if (room.vote_deadline && Date.now() >= room.vote_deadline) {
      await answerCallback(env, query.id, "انتهى وقت التصويت.");
      const pendingVotes = await env.DB.prepare("SELECT COUNT(*) AS n FROM spy_votes WHERE chat_id=?").bind(chatId).first();
      if (!pendingVotes || !pendingVotes.n) {
        await env.DB.prepare("UPDATE spy_rooms SET status='playing', vote_deadline=NULL, discussion_deadline=NULL WHERE chat_id=? AND status='voting'").bind(chatId).run();
        return say(env, chatId, "انتهى التصويت دون تسجيل أصوات. الجولة ما زالت مفتوحة؛ استخدموا /spy_vote عند الاستعداد.");
      }
      return resolveVote(env, chatId, room);
    }
    const target = data.slice(5);
    if (target === String(user.id)) return answerCallback(env, query.id, "ما تقدر تصوّت على نفسك.");
    const voter = await env.DB.prepare("SELECT user_id FROM spy_players WHERE chat_id=? AND user_id=? AND alive=1").bind(chatId, String(user.id)).first();
    const accused = await env.DB.prepare("SELECT user_id FROM spy_players WHERE chat_id=? AND user_id=? AND alive=1").bind(chatId, target).first();
    if (!voter || !accused) return answerCallback(env, query.id, "لازم تكون لاعباً مسجلاً.");
    await env.DB.prepare("INSERT INTO spy_votes (chat_id, voter_id, target_id) VALUES (?, ?, ?) ON CONFLICT(chat_id, voter_id) DO UPDATE SET target_id=excluded.target_id")
      .bind(chatId, String(user.id), target).run();
    await answerCallback(env, query.id, "وصل صوتك بسرية.");
    const total = await env.DB.prepare("SELECT COUNT(*) AS n FROM spy_players WHERE chat_id=? AND alive=1").bind(chatId).first();
    const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM spy_votes WHERE chat_id=?").bind(chatId).first();
    if (count.n >= total.n) return resolveVote(env, chatId, room);
    return null;
  }
}
async function resolveVote(env, chatId, room) {
  const result = await env.DB.prepare("SELECT target_id, COUNT(*) AS n FROM spy_votes WHERE chat_id=? GROUP BY target_id ORDER BY n DESC").bind(chatId).all();
  const rows = result.results || [];
  if (!rows.length) return;
  if (rows.length > 1 && rows[0].n === rows[1].n) {
    await env.DB.prepare("UPDATE spy_rooms SET status='playing', vote_deadline=NULL, discussion_deadline=? WHERE chat_id=?").bind(Date.now() + 60000, chatId).run();
    await removeVotes(env, chatId);
    return say(env, chatId, "⚖️ تعادل في الأصوات. ما فيه إدانة هالجولة. خذوا دقيقة للنقاش ثم استخدموا /spy_vote مرة ثانية.");
  }
  const accusedId = rows[0].target_id;
  const players = await getPlayers(env, chatId);
  const accused = players.find(p => p.user_id === accusedId);
  const spyCaught = accusedId === room.spy_player_id;
  await env.DB.prepare("UPDATE spy_rooms SET status=?, vote_deadline=NULL, discussion_deadline=NULL WHERE chat_id=?").bind(spyCaught ? "guessing" : "ended", chatId).run();
  const storyEnding = spyCaught
    ? "تم كشف الجاسوس. بقيت له فرصة أخيرة: يرسل للمحادثة الخاصة /spy_guess ثم اسم المكان. لن يُكشف الموقع قبل تخمينه."
    : "اتهمتم الشخص الخطأ. الجاسوس أفلت من الرقابة وربح الجولة.";
  const spyName = players.find(p => p.user_id === room.spy_player_id)?.first_name || "غير معروف";
  const resultText =
    "📁 نتيجة الملف 017\n\n" +
    (accused ? "المتهم: " + accused.first_name + "\n" : "") +
    "الأصوات: " + rows[0].n + "\n" +
    (spyCaught ? "النتيجة: تم كشف الجاسوس.\n" : "النتيجة: الجاسوس لم يُكشف.\n") +
    storyEnding + "\n" +
    (spyCaught ? "" : "\nالموقع الحقيقي: " + room.location + "\n") +
    "الجاسوس كان: " + spyName +
    "\n\nابدؤوا قضية جديدة باستخدام /spy_startgame.";
  return sendAnimated(env, chatId, resultText);
}
async function sendRealPhoto(env, chatId, room) {
  const location = room && room.location ? room.location : LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)].name;
  const query = PHOTO_QUERIES[location] || "Doha Qatar city photography";
  try {
    const url = "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=" +
      encodeURIComponent("filetype:bitmap " + query + " photograph") +
      "&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1200&format=json&origin=*";
    const response = await fetch(url, { headers: { "User-Agent": "DalilSpyBot/1.0 (Telegram game; Wikimedia Commons photo search)" } });
    const data = await response.json();
    const pages = Object.values((data.query && data.query.pages) || {});
    const candidates = pages.filter(p => {
      const image = p.imageinfo && p.imageinfo[0];
      if (!image || !image.url || !/\.(jpg|jpeg)$/i.test(image.url)) return false;
      const meta = image.extmetadata || {};
      const searchable = [p.title, meta.Description && meta.Description.value].join(" ").replace(/<[^>]*>/g, " ");
      return !/(AI[- ]generated|artificial intelligence|Midjourney|Stable Diffusion|DALL[- ]?E|synthetic image|illustration|digital art|rendering)/i.test(searchable);
    });
    if (!candidates.length) return say(env, chatId, "تعذّر العثور على صورة مناسبة للموقع حالياً. جرّب /spy_photo بعد قليل.");
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const info = chosen.imageinfo[0];
    const imageUrl = info.thumburl || info.url;
    const title = (chosen.title || "").replace(/^File:/, "").replace(/_/g, " ");
    const meta = info.extmetadata || {};
    const license = meta.LicenseShortName && meta.LicenseShortName.value || "راجع صفحة الملف";
    const creator = meta.Artist && meta.Artist.value ? meta.Artist.value.replace(/<[^>]*>/g, "").slice(0, 160) : "غير مذكور";
    const sourceUrl = info.descriptionurl || ("https://commons.wikimedia.org/wiki/" + encodeURIComponent((chosen.title || "").replace(/ /g, "_")));
    return tg(env, "sendPhoto", {
      chat_id: chatId,
      photo: imageUrl,
      caption: "📁 أرشيف المهمة\nالموقع: " + location + "\nالملف: " + title + "\nالمصوّر: " + creator + "\nالترخيص: " + license + "\nالمصدر: " + sourceUrl
    });
  } catch (error) {
    console.error("Photo search failed", error);
    return say(env, chatId, "تعذّر جلب صورة للمهمة حالياً. تقدرون تواصلون اللعبة.");
  }
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/repair-hook-7d4a91c82f6e4b13") {
      if (!env.BOT_TOKEN) return new Response("BOT_TOKEN binding missing", { status: 500 });
      const target = "https://dalil-spy-bot.mic3ul-weirdwolf.workers.dev/";
      const registered = await tg(env, "setWebhook", { url: target, allowed_updates: ["message", "callback_query"] });
      if (!registered || !registered.ok) return new Response("Webhook registration failed: " + (registered && registered.description || "Telegram API error"), { status: 502 });
      const verified = await tg(env, "getWebhookInfo", {});
      if (!verified || !verified.ok || !verified.result || verified.result.url !== target) {
        return new Response("Webhook verification failed. Please retry later.", { status: 502 });
      }
      return new Response("Dalil Spy Bot webhook registered and verified. You can now message the bot with /start.", { status: 200 });
    }
    if (request.method === "GET") return new Response("Dalil Spy Bot is online.", { status: 200 });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
    if (!env.BOT_TOKEN || !env.DB) return new Response("Missing BOT_TOKEN or DB binding", { status: 500 });
    if (env.WEBHOOK_SECRET) {
      const supplied = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
      if (supplied !== env.WEBHOOK_SECRET) return new Response("Unauthorized", { status: 401 });
    }
    let update;
    try { update = await request.json(); } catch { return new Response("Invalid JSON", { status: 400 }); }
    try {
      if (update.message) await handleMessage(env, update.message);
      else if (update.callback_query) await handleCallback(env, update.callback_query);
    } catch (error) {
      console.error("Update handler failed", error);
    }
    return new Response("ok", { status: 200 });
  },
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil((async () => {
      const now = Date.now();
      const expired = await env.DB.prepare("SELECT * FROM spy_rooms WHERE (status='waiting' AND join_deadline IS NOT NULL AND join_deadline<=?) OR (status='playing' AND discussion_deadline IS NOT NULL AND discussion_deadline<=?) OR (status='voting' AND vote_deadline IS NOT NULL AND vote_deadline<=?)").bind(now, now, now).all();
      for (const room of (expired.results || [])) {
        if (room.status === "waiting") {
          const players = await getPlayers(env, room.chat_id);
          if (players.length >= 4) {
            await say(env, room.chat_id, "⏱️ انتهى التسجيل. العدد اكتمل، تبدأ الجولة الآن.");
            await beginGame(env, room.chat_id, null, true);
          } else {
            await env.DB.prepare("UPDATE spy_rooms SET status='closed' WHERE chat_id=? AND status='waiting'").bind(room.chat_id).run();
            await say(env, room.chat_id, "⏱️ انتهت مهلة التسجيل ولم يكتمل الحد الأدنى (4 لاعبين). أُغلق الملف؛ افتحوا ملفاً جديداً بـ /spy_startgame.");
          }
        } else if (room.status === "playing") {
          await say(env, room.chat_id, "⏱️ انتهى وقت النقاش. يبدأ التصويت الآن.");
          await openVote(env, room.chat_id);
        } else if (room.status === "voting") {
          const votes = await env.DB.prepare("SELECT COUNT(*) AS n FROM spy_votes WHERE chat_id=?").bind(room.chat_id).first();
          if (!votes || !votes.n) {
            await env.DB.prepare("UPDATE spy_rooms SET status='playing', vote_deadline=NULL, discussion_deadline=NULL WHERE chat_id=? AND status='voting'").bind(room.chat_id).run();
            await say(env, room.chat_id, "⏱️ انتهى التصويت دون أي أصوات. الجولة ما زالت مفتوحة؛ استخدموا /spy_vote عند الاستعداد.");
            await removeVotes(env, room.chat_id);
          } else {
            await say(env, room.chat_id, "⏱️ انتهى وقت التصويت. تُحسب الأصوات المسجلة الآن.");
            await resolveVote(env, room.chat_id, room);
          }
        }
      }
      const target = "https://dalil-spy-bot.mic3ul-weirdwolf.workers.dev/";
      const current = await tg(env, "getWebhookInfo", {});
      if (!current || !current.ok) {
        console.error("Webhook status check failed");
        return;
      }
      if (!current.result || current.result.url !== target) {
        const registered = await tg(env, "setWebhook", {
          url: target,
          allowed_updates: ["message", "callback_query"]
        });
        if (!registered || !registered.ok) {
          console.error("Webhook registration failed");
          return;
        }
      }
      const verified = await tg(env, "getWebhookInfo", {});
      console.log("Webhook verification", Boolean(verified && verified.ok), verified && verified.result && verified.result.url, verified && verified.result && verified.result.pending_update_count);
    })());
  }
};
