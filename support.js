/* v85: small safe markdown renderer for AI plan / AI draft output (Command Center + Composer).
   Escape HTML first, then convert **bold**, ## / ### headings, - bullets, 1. numbered lists
   and | tables | into clean HTML. No raw HTML from the AI ever reaches the page. */
function lmEscapeHtml85(s){ return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function lmInlineMd85(s){
  var t = lmEscapeHtml85(s);
  t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/(^|[^*\w])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  t = t.replace(/`([^`\n]+)`/g, "<code>$1</code>");
  return t;
}
function lmMdTable85(rows){
  function cells(line){
    var parts = line.split("|").map(function(c){ return c.trim(); });
    if (parts.length && parts[0] === "") parts.shift();
    if (parts.length && parts[parts.length - 1] === "") parts.pop();
    return parts;
  }
  var head = cells(rows[0]);
  var body = [];
  for (var i = 1; i < rows.length; i++){
    if (rows[i].indexOf("-") >= 0 && /^[\s|:\-]+$/.test(rows[i])) continue;
    body.push(cells(rows[i]));
  }
  var h = "<table><thead><tr>" + head.map(function(c){ return "<th>" + lmInlineMd85(c) + "</th>"; }).join("") + "</tr></thead><tbody>";
  h += body.map(function(r){ return "<tr>" + r.map(function(c){ return "<td>" + lmInlineMd85(c) + "</td>"; }).join("") + "</tr>"; }).join("");
  return h + "</tbody></table>";
}
function lmRenderAiMarkdown85(md){
  var lines = String(md == null ? "" : md).replace(/\r\n/g, "\n").split("\n");
  var out = [], items = [], listTag = "", table = [];
  function flushList(){ if (listTag){ out.push("<" + listTag + ">" + items.map(function(it){ return "<li>" + lmInlineMd85(it) + "</li>"; }).join("") + "</" + listTag + ">"); items = []; listTag = ""; } }
  function flushTable(){ if (table.length){ out.push(lmMdTable85(table)); table = []; } }
  lines.forEach(function(raw){
    var line = raw.trim();
    if (line.charAt(0) === "|" && line.indexOf("|", 1) > 0){ flushList(); table.push(line); return; }
    flushTable();
    if (!line){ flushList(); return; }
    var m;
    if ((m = line.match(/^#{1,3}\s+(.*)$/))){ flushList(); out.push(line.indexOf("###") === 0 ? "<h4>" + lmInlineMd85(m[1]) + "</h4>" : "<h3>" + lmInlineMd85(m[1]) + "</h3>"); return; }
    if ((m = line.match(/^\*\*([^*]+)\*\*$/))){ flushList(); out.push("<h4>" + lmInlineMd85(m[1]) + "</h4>"); return; }
    if ((m = line.match(/^[-*\u2022]\s+(.*)$/))){ if (listTag !== "ul"){ flushList(); listTag = "ul"; } items.push(m[1]); return; }
    if ((m = line.match(/^\d+[.)]\s+(.*)$/))){ if (listTag !== "ol"){ flushList(); listTag = "ol"; } items.push(m[1]); return; }
    flushList();
    out.push("<p>" + lmInlineMd85(line) + "</p>");
  });
  flushList(); flushTable();
  return out.join("\n") || "<p></p>";
}
window.renderAiMarkdown = lmRenderAiMarkdown85;
window.LM_renderMarkdown = lmRenderAiMarkdown85;

window.SUPPORT_KB = [
  {
    "id": "start",
    "cat": "Getting Started",
    "kw": [
      "start",
      "begin",
      "first",
      "use",
      "how to use",
      "shuru",
      "start karo"
    ],
    "q": "How do I start using the software?",
    "a": "Sign up on the login page, verify your email, complete your KYC (business details), then open the Dashboard. The User Guide page explains every tab step by step. You can also sign in with your Google account.",
    "q_ur": "سافٹ ویئر استعمال کیسے شروع کروں؟",
    "a_ur": "لاگ ان پیج پر سائن اپ کریں، ای میل ویریفائی کریں، KYC (کاروباری تفصیلات) مکمل کریں، پھر ڈیش بورڈ کھولیں۔ User Guide پیج پر ہر ٹیب کی تفصیل ہے۔ آپ اپنے Google اکاؤنٹ سے بھی سائن ان کر سکتے ہیں۔",
    "q_ar": "كيف أبدأ باستخدام البرنامج؟",
    "a_ar": "سجّل من صفحة تسجيل الدخول، وتحقق من بريدك الإلكتروني، وأكمل KYC (بيانات النشاط التجاري)، ثم افتح Dashboard. صفحة User Guide تشرح كل تبويب خطوة بخطوة. يمكنك أيضًا تسجيل الدخول باستخدام حساب Google الخاص بك.",
    "q_fa": "چگونه استفاده از نرم‌افزار را شروع کنم؟",
    "a_fa": "در صفحه ورود ثبت‌نام کنید، ایمیل خود را تأیید کنید، KYC (مشخصات کسب‌وکار) را کامل کنید، سپس Dashboard را باز کنید. صفحه User Guide هر تب را قدم‌به‌قدم توضیح می‌دهد. همچنین می‌توانید با حساب Google خود وارد شوید.",
    "q_hi": "मैं सॉफ़्टवेयर का उपयोग कैसे शुरू करूँ?",
    "a_hi": "Login पेज पर साइन अप करें, अपना ईमेल सत्यापित करें, अपना KYC (व्यवसाय विवरण) पूरा करें, फिर Dashboard खोलें। User Guide पेज हर टैब को चरण-दर-चरण समझाता है। आप अपने Google खाते से भी साइन इन कर सकते हैं।",
    "q_bn": "আমি কীভাবে সফটওয়্যারটি ব্যবহার শুরু করব?",
    "a_bn": "লগইন পেজে সাইন আপ করুন, আপনার ইমেইল যাচাই করুন, আপনার KYC (ব্যবসার বিবরণ) সম্পূর্ণ করুন, তারপর Dashboard খুলুন। User Guide পেজ প্রতিটি ট্যাব ধাপে ধাপে ব্যাখ্যা করে। আপনি আপনার Google অ্যাকাউন্ট দিয়েও সাইন ইন করতে পারেন।",
    "q_es": "¿Cómo empiezo a usar el software?",
    "a_es": "Regístrese en la página de inicio de sesión, verifique su correo electrónico, complete su KYC (datos del negocio) y luego abra el Dashboard. La página User Guide explica cada pestaña paso a paso. También puedes iniciar sesión con tu cuenta de Google.",
    "q_fr": "Comment commencer à utiliser le logiciel ?",
    "a_fr": "Inscrivez-vous sur la page de connexion, vérifiez votre e-mail, complétez votre KYC (coordonnées de l'entreprise), puis ouvrez le Dashboard. La page User Guide explique chaque onglet étape par étape. Vous pouvez aussi vous connecter avec votre compte Google.",
    "q_pt": "Como começo a usar o software?",
    "a_pt": "Cadastre-se na página de login, verifique seu e-mail, complete seu KYC (dados da empresa) e depois abra o Dashboard. A página User Guide explica cada aba passo a passo. Você também pode entrar com sua conta do Google.",
    "q_tr": "Yazılımı kullanmaya nasıl başlarım?",
    "a_tr": "Giriş sayfasında kaydolun, e-postanızı doğrulayın, KYC'nizi (işletme bilgileri) tamamlayın, ardından Dashboard'u açın. User Guide sayfası her sekmeyi adım adım açıklar. Google hesabınızla da giriş yapabilirsiniz.",
    "q_id": "Bagaimana cara mulai menggunakan perangkat lunak?",
    "a_id": "Daftar di halaman login, verifikasi email Anda, lengkapi KYC Anda (detail bisnis), lalu buka Dashboard. Halaman User Guide menjelaskan setiap tab langkah demi langkah. Anda juga dapat masuk dengan akun Google Anda.",
    "q_zh": "如何开始使用本软件？",
    "a_zh": "在登录页面注册，验证您的邮箱，完善您的KYC（企业资料），然后打开Dashboard。User Guide页面会逐步讲解每个选项卡。 您也可以使用 Google 帐户登录。",
    "q_ru": "Как начать пользоваться программой?",
    "a_ru": "Зарегистрируйтесь на странице входа, подтвердите свой e-mail, заполните KYC (данные бизнеса), затем откройте Dashboard. Страница User Guide объясняет каждую вкладку шаг за шагом. Вы также можете войти с помощью аккаунта Google.",
    "q_de": "Wie fange ich an, die Software zu benutzen?",
    "a_de": "Registrieren Sie sich auf der Anmeldeseite, bestätigen Sie Ihre E-Mail, vervollständigen Sie Ihr KYC (Geschäftsdaten) und öffnen Sie dann das Dashboard. Die Seite User Guide erklärt jede Registerkarte Schritt für Schritt. Sie können sich auch mit Ihrem Google-Konto anmelden.",
    "q_ja": "ソフトウェアを使い始めるにはどうすればよいですか？",
    "a_ja": "ログインページでサインアップし、メールを確認して、KYC（事業情報）を完了してから、Dashboardを開いてください。User Guideページでは各タブをステップごとに説明しています。 Googleアカウントでもサインインできます。"
  },
  {
    "id": "login",
    "cat": "Login & Account",
    "kw": [
      "login",
      "sign in",
      "password",
      "forgot",
      "reset",
      "log in"
    ],
    "q": "I forgot my password. What do I do?",
    "a": "On the login page, tap Forgot Password. You will get a reset link by email. Open it and set a new password.",
    "q_ur": "میں اپنا پاس ورڈ بھول گیا ہوں۔ کیا کروں؟",
    "a_ur": "لاگ ان پیج پر Forgot Password دبائیں۔ ای میل پر ری سیٹ لنک آئے گا۔ اسے کھول کر نیا پاس ورڈ سیٹ کریں۔",
    "q_ar": "نسيت كلمة المرور. ماذا أفعل؟",
    "a_ar": "في صفحة تسجيل الدخول، اضغط Forgot Password. ستصلك رسالة إعادة تعيين عبر البريد الإلكتروني. افتحها وعيّن كلمة مرور جديدة.",
    "q_fa": "رمز عبور را فراموش کرده‌ام. چه کار کنم؟",
    "a_fa": "در صفحه ورود، روی Forgot Password بزنید. یک لینک بازنشانی از طریق ایمیل دریافت می‌کنید. آن را باز کنید و رمز عبور جدید تعیین کنید.",
    "q_hi": "मैं अपना पासवर्ड भूल गया। क्या करूँ?",
    "a_hi": "Login पेज पर Forgot Password दबाएँ। आपको ईमेल से रीसेट लिंक मिलेगा। उसे खोलें और नया पासवर्ड सेट करें।",
    "q_bn": "আমি আমার পাসওয়ার্ড ভুলে গেছি। কী করব?",
    "a_bn": "লগইন পেজে Forgot Password চাপুন। আপনি ইমেইলে একটি রিসেট লিংক পাবেন। সেটি খুলুন এবং একটি নতুন পাসওয়ার্ড সেট করুন।",
    "q_es": "Olvidé mi contraseña. ¿Qué hago?",
    "a_es": "En la página de inicio de sesión, toque Forgot Password. Recibirá un enlace de restablecimiento por correo electrónico. Ábralo y establezca una nueva contraseña.",
    "q_fr": "J'ai oublié mon mot de passe. Que faire ?",
    "a_fr": "Sur la page de connexion, appuyez sur Forgot Password. Vous recevrez un lien de réinitialisation par e-mail. Ouvrez-le et définissez un nouveau mot de passe.",
    "q_pt": "Esqueci minha senha. O que faço?",
    "a_pt": "Na página de login, toque em Forgot Password. Você receberá um link de redefinição por e-mail. Abra-o e defina uma nova senha.",
    "q_tr": "Şifremi unuttum. Ne yapmalıyım?",
    "a_tr": "Giriş sayfasında Forgot Password'a dokunun. E-posta ile bir sıfırlama bağlantısı alacaksınız. Açın ve yeni bir şifre belirleyin.",
    "q_id": "Saya lupa kata sandi. Apa yang harus saya lakukan?",
    "a_id": "Di halaman login, ketuk Forgot Password. Anda akan menerima tautan reset melalui email. Buka tautan itu dan atur kata sandi baru.",
    "q_zh": "我忘记了密码。该怎么办？",
    "a_zh": "在登录页面点击Forgot Password。您将收到一封包含重置链接的电子邮件。打开链接并设置新密码。",
    "q_ru": "Я забыл пароль. Что делать?",
    "a_ru": "На странице входа нажмите Forgot Password. Вы получите ссылку для сброса по e-mail. Откройте её и задайте новый пароль.",
    "q_de": "Ich habe mein Passwort vergessen. Was soll ich tun?",
    "a_de": "Tippen Sie auf der Anmeldeseite auf Forgot Password. Sie erhalten einen Link zum Zurücksetzen per E-Mail. Öffnen Sie ihn und legen Sie ein neues Passwort fest.",
    "q_ja": "パスワードを忘れました。どうすればよいですか？",
    "a_ja": "ログインページでForgot Passwordをタップしてください。メールでリセットリンクが届きます。開いて新しいパスワードを設定してください。"
  },
  {
    "id": "verify",
    "cat": "Login & Account",
    "kw": [
      "verify",
      "verification",
      "email",
      "confirm",
      "code"
    ],
    "q": "How does email verification work?",
    "a": "After sign up, we send a verification link to your email. Click it to verify. Check spam if you do not see it. The link brings you back to the login page.",
    "q_ur": "ای میل ویریفکیشن کیسے کام کرتی ہے؟",
    "a_ur": "سائن اپ کے بعد آپ کی ای میل پر ویریفکیشن لنک بھیجا جاتا ہے۔ اس پر کلک کر کے ویریفائی کریں۔ اگر نظر نہ آئے تو سپیم چیک کریں۔",
    "q_ar": "كيف يعمل التحقق من البريد الإلكتروني؟",
    "a_ar": "بعد التسجيل، نرسل رابط تحقق إلى بريدك الإلكتروني. اضغط عليه للتحقق. تحقق من البريد غير المرغوب فيه إذا لم تجده. يعيدك الرابط إلى صفحة تسجيل الدخول.",
    "q_fa": "تأیید ایمیل چگونه کار می‌کند؟",
    "a_fa": "پس از ثبت‌نام، یک لینک تأیید به ایمیل شما ارسال می‌کنیم. برای تأیید روی آن کلیک کنید. اگر آن را نمی‌بینید، پوشه اسپم را بررسی کنید. لینک شما را به صفحه ورود بازمی‌گرداند.",
    "q_hi": "ईमेल सत्यापन कैसे काम करता है?",
    "a_hi": "साइन अप के बाद, हम आपके ईमेल पर सत्यापन लिंक भेजते हैं। सत्यापित करने के लिए उस पर क्लिक करें। यदि आपको वह नहीं दिखता तो स्पैम जाँचें। लिंक आपको वापस login पेज पर ले आता है।",
    "q_bn": "ইমেইল যাচাইকরণ কীভাবে কাজ করে?",
    "a_bn": "সাইন আপের পর, আমরা আপনার ইমেইলে একটি যাচাইকরণ লিংক পাঠাই। যাচাই করতে সেটিতে ক্লিক করুন। না দেখলে স্প্যাম চেক করুন। লিংকটি আপনাকে লগইন পেজে ফিরিয়ে নিয়ে আসে।",
    "q_es": "¿Cómo funciona la verificación por correo electrónico?",
    "a_es": "Después de registrarse, le enviamos un enlace de verificación a su correo electrónico. Haga clic en él para verificar. Revise el spam si no lo ve. El enlace le devuelve a la página de inicio de sesión.",
    "q_fr": "Comment fonctionne la vérification par e-mail ?",
    "a_fr": "Après l'inscription, nous envoyons un lien de vérification à votre e-mail. Cliquez dessus pour vérifier. Vérifiez les spams si vous ne le voyez pas. Le lien vous ramène à la page de connexion.",
    "q_pt": "Como funciona a verificação de e-mail?",
    "a_pt": "Após o cadastro, enviamos um link de verificação para seu e-mail. Clique nele para verificar. Verifique o spam se não o vir. O link leva você de volta à página de login.",
    "q_tr": "E-posta doğrulaması nasıl çalışır?",
    "a_tr": "Kaydolduktan sonra e-postanıza bir doğrulama bağlantısı göndeririz. Doğrulamak için tıklayın. Görmüyorsanız spam klasörünü kontrol edin. Bağlantı sizi giriş sayfasına geri götürür.",
    "q_id": "Bagaimana cara kerja verifikasi email?",
    "a_id": "Setelah mendaftar, kami mengirim tautan verifikasi ke email Anda. Klik tautan itu untuk memverifikasi. Periksa spam jika Anda tidak melihatnya. Tautan itu membawa Anda kembali ke halaman login.",
    "q_zh": "电子邮件验证如何工作？",
    "a_zh": "注册后，我们会向您的邮箱发送一封验证链接。点击链接进行验证。如果没有看到，请检查垃圾邮件。链接会将您带回登录页面。",
    "q_ru": "Как работает подтверждение e-mail?",
    "a_ru": "После регистрации мы отправляем ссылку подтверждения на ваш e-mail. Нажмите на неё, чтобы подтвердить. Если не видите её, проверьте спам. Ссылка вернёт вас на страницу входа.",
    "q_de": "Wie funktioniert die E-Mail-Verifizierung?",
    "a_de": "Nach der Registrierung senden wir Ihnen einen Verifizierungslink an Ihre E-Mail. Klicken Sie darauf, um zu verifizieren. Prüfen Sie den Spam-Ordner, wenn Sie ihn nicht sehen. Der Link führt Sie zurück zur Anmeldeseite.",
    "q_ja": "メール認証はどのように機能しますか？",
    "a_ja": "サインアップ後、確認リンクをメールでお送りします。クリックして確認してください。見つからない場合は迷惑メールを確認してください。リンクからログインページに戻ります。"
  },
  {
    "id": "kyc",
    "cat": "Login & Account",
    "kw": [
      "kyc",
      "business details",
      "profile",
      "signup",
      "sign up"
    ],
    "q": "What is KYC and what do I fill in?",
    "a": "KYC is your business profile after first login: owner name, business name, business type, country, city, address, WhatsApp number, business size and channels you want to use.",
    "q_ur": "KYC کیا ہے اور اس میں کیا بھرنا ہے؟",
    "a_ur": "KYC پہلی لاگ ان کے بعد آپ کا کاروباری پروفائل ہے: مالک کا نام، کاروبار کا نام، قسم، ملک، شہر، پتہ، واٹس ایپ نمبر، کاروبار کا سائز اور چینلز۔",
    "q_ar": "ما هو KYC وماذا أملأ فيه؟",
    "a_ar": "KYC هو ملف نشاطك التجاري بعد أول تسجيل دخول: اسم المالك، واسم النشاط التجاري، ونوع النشاط التجاري، والبلد، والمدينة، والعنوان، ورقم WhatsApp، وحجم النشاط التجاري، والقنوات التي تريد استخدامها.",
    "q_fa": "KYC چیست و چه چیزی را باید پر کنم؟",
    "a_fa": "KYC مشخصات کسب‌وکار شما پس از اولین ورود است: نام مالک، نام کسب‌وکار، نوع کسب‌وکار، کشور، شهر، آدرس، شماره WhatsApp، اندازه کسب‌وکار و کانال‌هایی که می‌خواهید استفاده کنید.",
    "q_hi": "KYC क्या है और मुझे क्या भरना है?",
    "a_hi": "KYC पहली बार लॉगिन के बाद आपकी व्यवसाय प्रोफ़ाइल है: मालिक का नाम, व्यवसाय का नाम, व्यवसाय का प्रकार, देश, शहर, पता, WhatsApp नंबर, व्यवसाय का आकार और वे चैनल जिनका आप उपयोग करना चाहते हैं।",
    "q_bn": "KYC কী এবং আমাকে কী পূরণ করতে হবে?",
    "a_bn": "KYC হল প্রথম লগইনের পর আপনার ব্যবসার প্রোফাইল: মালিকের নাম, ব্যবসার নাম, ব্যবসার ধরন, দেশ, শহর, ঠিকানা, WhatsApp নম্বর, ব্যবসার আকার এবং আপনি যে চ্যানেলগুলি ব্যবহার করতে চান।",
    "q_es": "¿Qué es KYC y qué debo completar?",
    "a_es": "KYC es su perfil de negocio después del primer inicio de sesión: nombre del propietario, nombre del negocio, tipo de negocio, país, ciudad, dirección, número de WhatsApp, tamaño del negocio y canales que desea usar.",
    "q_fr": "Qu'est-ce que le KYC et que dois-je remplir ?",
    "a_fr": "Le KYC est votre profil d'entreprise après la première connexion : nom du propriétaire, nom de l'entreprise, type d'entreprise, pays, ville, adresse, numéro WhatsApp, taille de l'entreprise et canaux que vous souhaitez utiliser.",
    "q_pt": "O que é KYC e o que devo preencher?",
    "a_pt": "KYC é o seu perfil de empresa após o primeiro login: nome do proprietário, nome da empresa, tipo de empresa, país, cidade, endereço, número de WhatsApp, tamanho da empresa e canais que deseja usar.",
    "q_tr": "KYC nedir ve ne doldurmalıyım?",
    "a_tr": "KYC, ilk girişten sonraki işletme profilinizdir: sahip adı, işletme adı, işletme türü, ülke, şehir, adres, WhatsApp numarası, işletme büyüklüğü ve kullanmak istediğiniz kanallar.",
    "q_id": "Apa itu KYC dan apa yang harus saya isi?",
    "a_id": "KYC adalah profil bisnis Anda setelah login pertama: nama pemilik, nama bisnis, jenis bisnis, negara, kota, alamat, nomor WhatsApp, ukuran bisnis, dan saluran yang ingin Anda gunakan.",
    "q_zh": "什么是KYC，我需要填写什么？",
    "a_zh": "KYC是您首次登录后的企业资料：所有者姓名、企业名称、企业类型、国家、城市、地址、WhatsApp号码、企业规模以及您想使用的渠道。",
    "q_ru": "Что такое KYC и что нужно заполнить?",
    "a_ru": "KYC — это профиль вашего бизнеса после первого входа: имя владельца, название бизнеса, тип бизнеса, страна, город, адрес, номер WhatsApp, размер бизнеса и каналы, которые вы хотите использовать.",
    "q_de": "Was ist KYC und was muss ich ausfüllen?",
    "a_de": "KYC ist Ihr Geschäftsprofil nach der ersten Anmeldung: Name des Inhabers, Firmenname, Geschäftsart, Land, Stadt, Adresse, WhatsApp-Nummer, Unternehmensgröße und Kanäle, die Sie nutzen möchten.",
    "q_ja": "KYCとは何ですか？何を入力すればよいですか？",
    "a_ja": "KYCは初回ログイン後の事業プロフィールです。所有者名、事業名、事業種別、国、都市、住所、WhatsApp番号、事業規模、使用したいチャネルを入力します。"
  },
  {
    "id": "language",
    "cat": "Getting Started",
    "kw": [
      "language",
      "urdu",
      "arabic",
      "translate",
      "zaban",
      "bhasha"
    ],
    "q": "How do I change the language?",
    "a": "Use the language dropdown on the Dashboard. There are 15 languages. You choose once and it applies everywhere, including RTL for Urdu, Arabic and Persian.",
    "q_ur": "زبان کیسے تبدیل کروں؟",
    "a_ur": "ڈیش بورڈ پر language dropdown استعمال کریں۔ 15 زبانیں ہیں۔ ایک بار منتخب کریں، ہر جگہ لاگو ہو جائے گی۔ اردو، عربی اور فارسی میں RTL بھی ہے۔",
    "q_ar": "كيف أغيّر اللغة؟",
    "a_ar": "استخدم قائمة اللغة المنسدلة في Dashboard. هناك 15 languages. تختار مرة واحدة وتُطبَّق في كل مكان، بما في ذلك RTL للغات Urdu وArabic وPersian.",
    "q_fa": "چگونه زبان را تغییر دهم؟",
    "a_fa": "از منوی کشویی زبان در Dashboard استفاده کنید. 15 languages وجود دارد. یک بار انتخاب می‌کنید و همه‌جا اعمال می‌شود، از جمله RTL برای Urdu وArabic وPersian.",
    "q_hi": "मैं भाषा कैसे बदलूँ?",
    "a_hi": "Dashboard पर भाषा ड्रॉपडाउन का उपयोग करें। 15 languages हैं। आप एक बार चुनते हैं और यह हर जगह लागू होती है, जिसमें Urdu, Arabic और Persian के लिए RTL भी शामिल है।",
    "q_bn": "আমি কীভাবে ভাষা পরিবর্তন করব?",
    "a_bn": "Dashboard-এ ভাষার ড্রপডাউন ব্যবহার করুন। 15 languages আছে। আপনি একবার বেছে নেন এবং এটি সর্বত্র প্রযোজ্য হয়, যার মধ্যে Urdu, Arabic এবং Persian-এর জন্য RTL অন্তর্ভুক্ত।",
    "q_es": "¿Cómo cambio el idioma?",
    "a_es": "Use el menú desplegable de idioma en el Dashboard. Hay 15 languages. Elige una vez y se aplica en todas partes, incluido RTL para Urdu, Arabic y Persian.",
    "q_fr": "Comment changer la langue ?",
    "a_fr": "Utilisez le menu déroulant de langue sur le Dashboard. Il y a 15 languages. Vous choisissez une fois et elle s'applique partout, y compris RTL pour Urdu, Arabic et Persian.",
    "q_pt": "Como mudo o idioma?",
    "a_pt": "Use o menu suspenso de idioma no Dashboard. São 15 languages. Você escolhe uma vez e ele se aplica em todos os lugares, incluindo RTL para Urdu, Arabic e Persian.",
    "q_tr": "Dili nasıl değiştiririm?",
    "a_tr": "Dashboard'daki dil açılır menüsünü kullanın. 15 languages vardır. Bir kez seçersiniz ve Urdu, Arabic ve Persian için RTL dahil her yerde uygulanır.",
    "q_id": "Bagaimana cara mengubah bahasa?",
    "a_id": "Gunakan menu tarik-turun bahasa di Dashboard. Ada 15 languages. Anda memilih sekali dan berlaku di mana-mana, termasuk RTL untuk Urdu, Arabic, dan Persian.",
    "q_zh": "如何更改语言？",
    "a_zh": "使用Dashboard上的语言下拉菜单。共有15 languages。您只需选择一次，即可应用到所有地方，包括Urdu、Arabic和Persian的RTL。",
    "q_ru": "Как изменить язык?",
    "a_ru": "Используйте раскрывающийся список языков на Dashboard. Доступно 15 languages. Вы выбираете один раз, и он применяется везде, включая RTL для Urdu, Arabic и Persian.",
    "q_de": "Wie ändere ich die Sprache?",
    "a_de": "Verwenden Sie das Sprach-Dropdown auf dem Dashboard. Es gibt 15 languages. Sie wählen einmal und sie gilt überall, einschließlich RTL für Urdu, Arabic und Persian.",
    "q_ja": "言語を変更するにはどうすればよいですか？",
    "a_ja": "Dashboardの言語ドロップダウンを使用してください。15 languagesがあります。一度選択すると、Urdu、Arabic、PersianのRTLを含め、すべての場所に適用されます。"
  },
  {
    "id": "dashboard",
    "cat": "Getting Started",
    "kw": [
      "dashboard",
      "home",
      "main",
      "overview"
    ],
    "q": "What is on the Dashboard?",
    "a": "Your wallet balance, total contacts, campaigns and messages, recent campaigns, team banner (if you are a team member) and trial days left. Quick actions open Contacts, Campaigns, Inbox and Reports.",
    "q_ur": "ڈیش بورڈ پر کیا ہے؟",
    "a_ur": "آپ کا والیٹ بیلنس، کل رابطے، مہمات اور پیغامات، حالیہ مہمات، ٹیم بینر اور ٹرائل کے باقی دن۔ Quick actions سے Contacts, Campaigns, Inbox اور Reports کھلتے ہیں۔",
    "q_ar": "ماذا يوجد في Dashboard؟",
    "a_ar": "رصيد محفظتك، وإجمالي جهات الاتصال، والحملات والرسائل، وأحدث الحملات، وشريط الفريق (إذا كنت عضو فريق)، والأيام المتبقية من التجربة. الإجراءات السريعة تفتح Contacts وCampaigns وInbox وReports.",
    "q_fa": "در Dashboard چه چیزی هست؟",
    "a_fa": "موجودی کیف پول، تعداد کل مخاطبان، کمپین‌ها و پیام‌ها، آخرین کمپین‌ها، بنر تیم (اگر عضو تیم هستید) و روزهای باقی‌مانده از دوره آزمایشی. اقدامات سریع Contacts وCampaigns وInbox وReports را باز می‌کنند.",
    "q_hi": "Dashboard पर क्या है?",
    "a_hi": "आपका वॉलेट बैलेंस, कुल संपर्क, अभियान और संदेश, हाल के अभियान, टीम बैनर (यदि आप टीम सदस्य हैं) और बचे हुए परीक्षण दिन। त्वरित कार्रवाइयाँ Contacts, Campaigns, Inbox और Reports खोलती हैं।",
    "q_bn": "Dashboard-এ কী আছে?",
    "a_bn": "আপনার ওয়ালেট ব্যালেন্স, মোট যোগাযোগ, ক্যাম্পেইন ও বার্তা, সাম্প্রতিক ক্যাম্পেইন, টিম ব্যানার (যদি আপনি টিম সদস্য হন) এবং অবশিষ্ট ট্রায়াল দিন। দ্রুত পদক্ষেপগুলি Contacts, Campaigns, Inbox এবং Reports খোলে।",
    "q_es": "¿Qué hay en el Dashboard?",
    "a_es": "Su saldo de billetera, contactos totales, campañas y mensajes, campañas recientes, banner de equipo (si es miembro del equipo) y días de prueba restantes. Las acciones rápidas abren Contacts, Campaigns, Inbox y Reports.",
    "q_fr": "Que contient le Dashboard ?",
    "a_fr": "Votre solde de portefeuille, le nombre total de contacts, les campagnes et messages, les campagnes récentes, la bannière d'équipe (si vous êtes membre d'une équipe) et les jours d'essai restants. Les actions rapides ouvrent Contacts, Campaigns, Inbox et Reports.",
    "q_pt": "O que há no Dashboard?",
    "a_pt": "Seu saldo de carteira, total de contatos, campanhas e mensagens, campanhas recentes, banner da equipe (se você for membro da equipe) e dias de teste restantes. As ações rápidas abrem Contacts, Campaigns, Inbox e Reports.",
    "q_tr": "Dashboard'da ne var?",
    "a_tr": "Cüzdan bakiyeniz, toplam kişiler, kampanyalar ve mesajlar, son kampanyalar, ekip bandı (ekip üyesiyseniz) ve kalan deneme günleri. Hızlı işlemler Contacts, Campaigns, Inbox ve Reports'u açar.",
    "q_id": "Apa saja yang ada di Dashboard?",
    "a_id": "Saldo dompet Anda, total kontak, kampanye dan pesan, kampanye terbaru, banner tim (jika Anda anggota tim), dan sisa hari uji coba. Tindakan cepat membuka Contacts, Campaigns, Inbox, dan Reports.",
    "q_zh": "Dashboard上有什么？",
    "a_zh": "您的钱包余额、联系人总数、营销活动和消息、最近的营销活动、团队横幅（如果您是团队成员）以及剩余试用天数。快捷操作可打开Contacts、Campaigns、Inbox和Reports。",
    "q_ru": "Что находится на Dashboard?",
    "a_ru": "Баланс вашего кошелька, общее число контактов, кампании и сообщения, недавние кампании, баннер команды (если вы участник команды) и оставшиеся дни пробного периода. Быстрые действия открывают Contacts, Campaigns, Inbox и Reports.",
    "q_de": "Was ist auf dem Dashboard?",
    "a_de": "Ihr Wallet-Guthaben, Gesamtkontakte, Kampagnen und Nachrichten, aktuelle Kampagnen, Team-Banner (wenn Sie Teammitglied sind) und verbleibende Testtage. Schnellaktionen öffnen Contacts, Campaigns, Inbox und Reports.",
    "q_ja": "Dashboardには何がありますか？",
    "a_ja": "ウォレット残高、連絡先総数、キャンペーンとメッセージ、最近のキャンペーン、チームバナー（チームメンバーの場合）、残りのトライアル日数です。クイックアクションからContacts、Campaigns、Inbox、Reportsを開けます。"
  },
  {
    "id": "contacts_add",
    "cat": "Contacts",
    "kw": [
      "add contact",
      "new contact",
      "contact add"
    ],
    "q": "How do I add a contact?",
    "a": "Open Contacts and use the add form: name, phone, email, city and tags. Tick opt-in only for contacts who agreed to receive your messages.",
    "q_ur": "رابطہ کیسے شامل کروں؟",
    "a_ur": "Contacts کھولیں اور فارم بھریں: نام، فون، ای میل، شہر اور ٹیگز۔ opt-in صرف ان رابطوں کے لیے ٹک کریں جنہوں نے پیغامات کی اجازت دی ہو۔",
    "q_ar": "كيف أضيف جهة اتصال؟",
    "a_ar": "افتح Contacts واستخدم نموذج الإضافة: الاسم، والهاتف، والبريد الإلكتروني، والمدينة، والعلامات. ضع علامة opt-in فقط لجهات الاتصال التي وافقت على تلقي رسائلك.",
    "q_fa": "چگونه مخاطب اضافه کنم؟",
    "a_fa": "Contacts را باز کنید و از فرم افزودن استفاده کنید: نام، تلفن، ایمیل، شهر و برچسب‌ها. فقط برای مخاطبانی که برای دریافت پیام‌های شما رضایت داده‌اند، opt-in را علامت بزنید.",
    "q_hi": "मैं संपर्क कैसे जोड़ूँ?",
    "a_hi": "Contacts खोलें और जोड़ने वाले फ़ॉर्म का उपयोग करें: नाम, फ़ोन, ईमेल, शहर और टैग। केवल उन संपर्कों के लिए opt-in टिक करें जो आपके संदेश प्राप्त करने के लिए सहमत हुए हैं।",
    "q_bn": "আমি কীভাবে একটি যোগাযোগ যোগ করব?",
    "a_bn": "Contacts খুলুন এবং যোগ করার ফর্মটি ব্যবহার করুন: নাম, ফোন, ইমেইল, শহর এবং ট্যাগ। শুধুমাত্র সেই যোগাযোগগুলির জন্য opt-in টিক দিন যারা আপনার বার্তা পেতে সম্মত হয়েছেন।",
    "q_es": "¿Cómo añado un contacto?",
    "a_es": "Abra Contacts y use el formulario para añadir: nombre, teléfono, correo electrónico, ciudad y etiquetas. Marque opt-in solo para los contactos que aceptaron recibir sus mensajes.",
    "q_fr": "Comment ajouter un contact ?",
    "a_fr": "Ouvrez Contacts et utilisez le formulaire d'ajout : nom, téléphone, e-mail, ville et étiquettes. Cochez opt-in uniquement pour les contacts qui ont accepté de recevoir vos messages.",
    "q_pt": "Como adiciono um contato?",
    "a_pt": "Abra Contacts e use o formulário de adição: nome, telefone, e-mail, cidade e etiquetas. Marque opt-in apenas para os contatos que concordaram em receber suas mensagens.",
    "q_tr": "Kişi nasıl eklerim?",
    "a_tr": "Contacts'u açın ve ekleme formunu kullanın: ad, telefon, e-posta, şehir ve etiketler. Yalnızca mesajlarınızı almayı kabul eden kişiler için opt-in işaretleyin.",
    "q_id": "Bagaimana cara menambahkan kontak?",
    "a_id": "Buka Contacts dan gunakan formulir tambah: nama, telepon, email, kota, dan tag. Centang opt-in hanya untuk kontak yang setuju menerima pesan Anda.",
    "q_zh": "如何添加联系人？",
    "a_zh": "打开Contacts并使用添加表单：姓名、电话、邮箱、城市和标签。仅对同意接收您消息的联系人勾选opt-in。",
    "q_ru": "Как добавить контакт?",
    "a_ru": "Откройте Contacts и используйте форму добавления: имя, телефон, e-mail, город и теги. Отмечайте opt-in только для контактов, которые согласились получать ваши сообщения.",
    "q_de": "Wie füge ich einen Kontakt hinzu?",
    "a_de": "Öffnen Sie Contacts und verwenden Sie das Formular zum Hinzufügen: Name, Telefon, E-Mail, Stadt und Tags. Setzen Sie opt-in nur bei Kontakten, die zugestimmt haben, Ihre Nachrichten zu erhalten.",
    "q_ja": "連絡先を追加するにはどうすればよいですか？",
    "a_ja": "Contactsを開き、追加フォームを使用してください。名前、電話、メール、都市、タグを入力します。メッセージの受信に同意した連絡先にのみopt-inをチェックしてください。"
  },
  {
    "id": "contacts_import",
    "cat": "Contacts",
    "kw": [
      "import",
      "excel",
      "csv",
      "upload contacts"
    ],
    "q": "How do I import contacts from Excel or CSV?",
    "a": "On the Contacts page, use Import to upload an Excel or CSV file. The software checks duplicates and invalid numbers and shows you a report before saving.",
    "q_ur": "Excel یا CSV سے رابطے کیسے امپورٹ کروں؟",
    "a_ur": "Contacts پیج پر Import سے Excel یا CSV فائل اپلوڈ کریں۔ سافٹ ویئر ڈپلیکیٹ اور غلط نمبر چیک کر کے رپورٹ دکھائے گا۔",
    "q_ar": "كيف أستورد جهات الاتصال من Excel أو CSV؟",
    "a_ar": "في صفحة Contacts، استخدم Import لرفع ملف Excel أو CSV. يتحقق البرنامج من الأرقام المكررة وغير الصالحة ويعرض لك تقريراً قبل الحفظ.",
    "q_fa": "چگونه مخاطبان را از Excel یا CSV وارد کنم؟",
    "a_fa": "در صفحه Contacts، از Import برای بارگذاری فایل Excel یا CSV استفاده کنید. نرم‌افزار شماره‌های تکراری و نامعتبر را بررسی می‌کند و پیش از ذخیره، گزارشی به شما نشان می‌دهد.",
    "q_hi": "मैं Excel या CSV से संपर्क कैसे आयात करूँ?",
    "a_hi": "Contacts पेज पर, Excel या CSV फ़ाइल अपलोड करने के लिए Import का उपयोग करें। सॉफ़्टवेयर डुप्लिकेट और अमान्य नंबरों की जाँच करता है और सहेजने से पहले आपको रिपोर्ट दिखाता है।",
    "q_bn": "আমি Excel বা CSV থেকে কীভাবে যোগাযোগ আমদানি করব?",
    "a_bn": "Contacts পেজে, Excel বা CSV ফাইল আপলোড করতে Import ব্যবহার করুন। সফটওয়্যার ডুপ্লিকেট এবং অবৈধ নম্বর পরীক্ষা করে এবং সংরক্ষণের আগে আপনাকে একটি প্রতিবেদন দেখায়।",
    "q_es": "¿Cómo importo contactos desde Excel o CSV?",
    "a_es": "En la página Contacts, use Import para subir un archivo Excel o CSV. El software revisa los números duplicados e inválidos y le muestra un informe antes de guardar.",
    "q_fr": "Comment importer des contacts depuis Excel ou CSV ?",
    "a_fr": "Sur la page Contacts, utilisez Import pour téléverser un fichier Excel ou CSV. Le logiciel vérifie les numéros en double et invalides et vous montre un rapport avant l'enregistrement.",
    "q_pt": "Como importo contatos de Excel ou CSV?",
    "a_pt": "Na página Contacts, use Import para enviar um arquivo Excel ou CSV. O software verifica números duplicados e inválidos e mostra um relatório antes de salvar.",
    "q_tr": "Excel veya CSV'den kişi nasıl aktarırım?",
    "a_tr": "Contacts sayfasında, Excel veya CSV dosyası yüklemek için Import'u kullanın. Yazılım yinelenen ve geçersiz numaraları denetler ve kaydetmeden önce size bir rapor gösterir.",
    "q_id": "Bagaimana cara mengimpor kontak dari Excel atau CSV?",
    "a_id": "Di halaman Contacts, gunakan Import untuk mengunggah file Excel atau CSV. Perangkat lunak memeriksa nomor duplikat dan tidak valid dan menampilkan laporan sebelum menyimpan.",
    "q_zh": "如何从Excel或CSV导入联系人？",
    "a_zh": "在Contacts页面，使用Import上传Excel或CSV文件。软件会检查重复和无效号码，并在保存前向您显示报告。",
    "q_ru": "Как импортировать контакты из Excel или CSV?",
    "a_ru": "На странице Contacts используйте Import, чтобы загрузить файл Excel или CSV. Программа проверяет повторяющиеся и недействительные номера и показывает отчёт перед сохранением.",
    "q_de": "Wie importiere ich Kontakte aus Excel oder CSV?",
    "a_de": "Verwenden Sie auf der Seite Contacts Import, um eine Excel- oder CSV-Datei hochzuladen. Die Software prüft doppelte und ungültige Nummern und zeigt Ihnen vor dem Speichern einen Bericht.",
    "q_ja": "ExcelやCSVから連絡先をインポートするにはどうすればよいですか？",
    "a_ja": "ContactsページでImportを使い、ExcelまたはCSVファイルをアップロードしてください。ソフトウェアが重複番号と無効な番号をチェックし、保存前にレポートを表示します。"
  },
  {
    "id": "contacts_clean",
    "cat": "Contacts",
    "kw": [
      "clean",
      "cleaning",
      "duplicate",
      "invalid",
      "data cleaning"
    ],
    "q": "What is data cleaning?",
    "a": "Data cleaning finds duplicate and invalid numbers in your contacts and lets you remove them. It is free, and you only pay for usable contacts when you send campaigns.",
    "q_ur": "Data cleaning کیا ہے؟",
    "a_ur": "Data cleaning آپ کے رابطوں میں ڈپلیکیٹ اور غلط نمبر ڈھونڈ کر ہٹانے دیتی ہے۔ یہ مفت ہے، اور مہم بھیجتے وقت آپ صرف قابلِ استعمال رابطوں کے لیے ادائیگی کرتے ہیں۔",
    "q_ar": "ما هو تنظيف البيانات؟",
    "a_ar": "تنظيف البيانات يجد الأرقام المكررة وغير الصالحة في جهات اتصالك ويتيح لك إزالتها. إنه مجاني، وتدفع فقط مقابل جهات الاتصال القابلة للاستخدام عند إرسال الحملات.",
    "q_fa": "پاکسازی داده‌ها چیست؟",
    "a_fa": "پاکسازی داده‌ها شماره‌های تکراری و نامعتبر را در مخاطبان شما پیدا می‌کند و امکان حذف آن‌ها را می‌دهد. رایگان است و هنگام ارسال کمپین فقط برای مخاطبان قابل‌استفاده پرداخت می‌کنید.",
    "q_hi": "डेटा सफ़ाई क्या है?",
    "a_hi": "डेटा सफ़ाई आपके संपर्कों में डुप्लिकेट और अमान्य नंबर ढूँढती है और आपको उन्हें हटाने देती है। यह मुफ़्त है, और अभियान भेजते समय आप केवल उपयोगी संपर्कों के लिए भुगतान करते हैं।",
    "q_bn": "ডেটা পরিষ্কার করা কী?",
    "a_bn": "ডেটা পরিষ্কার করা আপনার যোগাযোগগুলিতে ডুপ্লিকেট এবং অবৈধ নম্বর খুঁজে বের করে এবং সেগুলি সরাতে দেয়। এটি বিনামূল্যে, এবং ক্যাম্পেইন পাঠানোর সময় আপনি শুধুমাত্র ব্যবহারযোগ্য যোগাযোগের জন্য অর্থ প্রদান করেন।",
    "q_es": "¿Qué es la limpieza de datos?",
    "a_es": "La limpieza de datos encuentra los números duplicados e inválidos en sus contactos y le permite eliminarlos. Es gratuita, y solo paga por los contactos utilizables cuando envía campañas.",
    "q_fr": "Qu'est-ce que le nettoyage des données ?",
    "a_fr": "Le nettoyage des données trouve les numéros en double et invalides dans vos contacts et vous permet de les supprimer. C'est gratuit, et vous ne payez que pour les contacts utilisables lorsque vous envoyez des campagnes.",
    "q_pt": "O que é limpeza de dados?",
    "a_pt": "A limpeza de dados encontra números duplicados e inválidos em seus contatos e permite removê-los. É gratuita, e você só paga pelos contatos utilizáveis ao enviar campanhas.",
    "q_tr": "Veri temizleme nedir?",
    "a_tr": "Veri temizleme, kişilerinizdeki yinelenen ve geçersiz numaraları bulur ve kaldırmanıza olanak tanır. Ücretsizdir ve kampanya gönderirken yalnızca kullanılabilir kişiler için ödeme yaparsınız.",
    "q_id": "Apa itu pembersihan data?",
    "a_id": "Pembersihan data menemukan nomor duplikat dan tidak valid di kontak Anda dan memungkinkan Anda menghapusnya. Gratis, dan Anda hanya membayar untuk kontak yang dapat digunakan saat mengirim kampanye.",
    "q_zh": "什么是数据清理？",
    "a_zh": "数据清理会找出您联系人中的重复和无效号码，并让您将其删除。这是免费的，发送营销活动时您只需为可用的联系人付费。",
    "q_ru": "Что такое очистка данных?",
    "a_ru": "Очистка данных находит повторяющиеся и недействительные номера в ваших контактах и позволяет удалить их. Это бесплатно, и вы платите только за пригодные контакты при отправке кампаний.",
    "q_de": "Was ist Datenbereinigung?",
    "a_de": "Die Datenbereinigung findet doppelte und ungültige Nummern in Ihren Kontakten und lässt Sie diese entfernen. Sie ist kostenlos, und Sie zahlen beim Versenden von Kampagnen nur für nutzbare Kontakte.",
    "q_ja": "データクリーニングとは何ですか？",
    "a_ja": "データクリーニングは、連絡先の中の重複番号と無効な番号を見つけて削除できる機能です。無料で、キャンペーン送信時に使用可能な連絡先に対してのみ料金がかかります。"
  },
  {
    "id": "segments",
    "cat": "Contacts",
    "kw": [
      "segment",
      "segments",
      "group",
      "filter",
      "tag",
      "city"
    ],
    "q": "What are segments?",
    "a": "Segments are saved groups of contacts by tag or city. Create one in Contacts under Segments, then choose it when creating a campaign to message only that group.",
    "q_ur": "Segments کیا ہیں؟",
    "a_ur": "Segments ٹیگ یا شہر کے لحاظ سے رابطوں کے محفوظ شدہ گروپ ہیں۔ Contacts میں Segments سے بنائیں، پھر مہم بناتے وقت صرف اس گروپ کو منتخب کریں۔",
    "q_ar": "ما هي Segments؟",
    "a_ar": "Segments هي مجموعات محفوظة من جهات الاتصال حسب العلامة أو المدينة. أنشئ واحدة في Contacts ضمن Segments، ثم اخترها عند إنشاء حملة لمراسلة تلك المجموعة فقط.",
    "q_fa": "Segments چیست؟",
    "a_fa": "Segments گروه‌های ذخیره‌شده مخاطبان بر اساس برچسب یا شهر هستند. یکی را در Contacts زیر Segments بسازید، سپس هنگام ساخت کمپین آن را انتخاب کنید تا فقط به آن گروه پیام بدهید.",
    "q_hi": "Segments क्या हैं?",
    "a_hi": "Segments टैग या शहर के अनुसार संपर्कों के सहेजे गए समूह हैं। Contacts में Segments के अंतर्गत एक बनाएँ, फिर अभियान बनाते समय उसे चुनें ताकि केवल उस समूह को संदेश जाए।",
    "q_bn": "Segments কী?",
    "a_bn": "Segments হল ট্যাগ বা শহর অনুযায়ী যোগাযোগের সংরক্ষিত গোষ্ঠী। Contacts-এ Segments-এর অধীনে একটি তৈরি করুন, তারপর ক্যাম্পেইন তৈরির সময় সেটি বেছে নিন যাতে শুধুমাত্র সেই গোষ্ঠীকে বার্তা যায়।",
    "q_es": "¿Qué son los Segments?",
    "a_es": "Los Segments son grupos guardados de contactos por etiqueta o ciudad. Cree uno en Contacts, en Segments, y luego elíjalo al crear una campaña para enviar mensajes solo a ese grupo.",
    "q_fr": "Que sont les Segments ?",
    "a_fr": "Les Segments sont des groupes enregistrés de contacts par étiquette ou par ville. Créez-en un dans Contacts, sous Segments, puis choisissez-le lors de la création d'une campagne pour envoyer des messages uniquement à ce groupe.",
    "q_pt": "O que são Segments?",
    "a_pt": "Segments são grupos salvos de contatos por etiqueta ou cidade. Crie um em Contacts, em Segments, e depois escolha-o ao criar uma campanha para enviar mensagens apenas a esse grupo.",
    "q_tr": "Segments nedir?",
    "a_tr": "Segments, etiket veya şehre göre kişilerin kaydedilmiş gruplarıdır. Contacts'ta Segments altında bir tane oluşturun, ardından kampanya oluştururken onu seçin; böylece yalnızca o gruba mesaj gönderilir.",
    "q_id": "Apa itu Segments?",
    "a_id": "Segments adalah grup kontak tersimpan berdasarkan tag atau kota. Buat satu di Contacts di bawah Segments, lalu pilih saat membuat kampanye untuk mengirim pesan hanya ke grup itu.",
    "q_zh": "什么是Segments？",
    "a_zh": "Segments是按标签或城市保存的联系人分组。在Contacts的Segments下创建一个，然后在创建营销活动时选择它，只向该组发送消息。",
    "q_ru": "Что такое Segments?",
    "a_ru": "Segments — это сохранённые группы контактов по тегу или городу. Создайте группу в Contacts в разделе Segments, затем выберите её при создании кампании, чтобы писать только этой группе.",
    "q_de": "Was sind Segments?",
    "a_de": "Segments sind gespeicherte Kontaktgruppen nach Tag oder Stadt. Erstellen Sie eines in Contacts unter Segments und wählen Sie es dann beim Erstellen einer Kampagne, um nur dieser Gruppe Nachrichten zu senden.",
    "q_ja": "Segmentsとは何ですか？",
    "a_ja": "Segmentsは、タグまたは都市別に保存された連絡先グループです。ContactsのSegmentsで作成し、キャンペーン作成時に選択すると、そのグループにのみメッセージを送信できます。"
  },
  {
    "id": "campaigns_create",
    "cat": "Campaigns",
    "kw": [
      "campaign",
      "create campaign",
      "send campaign",
      "new campaign"
    ],
    "q": "How do I create a campaign?",
    "a": "Open Campaigns, set a name, pick any of the 13 channels, write your message or use a saved template, then schedule. WhatsApp, Email and SMS campaigns queue messages (wallet is charged per message). A social channel creates a free scheduled post in the Planner instead — no wallet charge.",
    "q_ur": "مہم کیسے بناؤں؟",
    "a_ur": "Campaigns کھولیں، نام رکھیں، 13 چینلز میں سے کوئی منتخب کریں، پیغام لکھیں یا محفوظ شدہ ٹیمپلیٹ استعمال کریں، پھر شیڈول کریں۔ WhatsApp, Email اور SMS مہمات پیغامات قطار میں لگاتی ہیں (ہر پیغام پر والیٹ چارج)۔ سوشل چینل منتخب کرنے پر Planner میں مفت شیڈول شدہ پوسٹ بنتی ہے — والیٹ چارج نہیں۔",
    "q_ar": "كيف أنشئ حملة؟",
    "a_ar": "افتح Campaigns، وحدد اسماً، واختر أي قناة من 13 channels، واكتب رسالتك أو استخدم template محفوظاً، ثم جدولها. حملات WhatsApp وEmail وSMS تضع الرسائل في قائمة الانتظار (تُخصم المحفظة لكل رسالة). اختيار قناة اجتماعية ينشئ منشوراً مجدولاً مجانياً في Planner بدلاً من ذلك — دون خصم من المحفظة.",
    "q_fa": "چگونه کمپین بسازم؟",
    "a_fa": "Campaigns را باز کنید، یک نام تعیین کنید، از میان 13 channels هر کانالی را انتخاب کنید، پیام خود را بنویسید یا از template ذخیره‌شده استفاده کنید، سپس زمان‌بندی کنید. کمپین‌های WhatsApp وEmail وSMS پیام‌ها را در صف قرار می‌دهند (کیف پول برای هر پیام شارژ می‌شود). انتخاب کانال اجتماعی به‌جای آن یک پست زمان‌بندی‌شده رایگان در Planner ایجاد می‌کند — بدون شارژ کیف پول.",
    "q_hi": "मैं अभियान कैसे बनाऊँ?",
    "a_hi": "Campaigns खोलें, नाम सेट करें, 13 channels में से कोई भी चैनल चुनें, अपना संदेश लिखें या सहेजा हुआ template उपयोग करें, फिर शेड्यूल करें। WhatsApp, Email और SMS अभियान संदेशों को कतार में लगाते हैं (वॉलेट से प्रति संदेश शुल्क लिया जाता है)। सोशल चैनल चुनने पर इसके बजाय Planner में एक मुफ़्त शेड्यूल पोस्ट बनती है — कोई वॉलेट शुल्क नहीं।",
    "q_bn": "আমি কীভাবে একটি ক্যাম্পেইন তৈরি করব?",
    "a_bn": "Campaigns খুলুন, একটি নাম সেট করুন, 13 channels থেকে যেকোনো চ্যানেল বেছে নিন, আপনার বার্তা লিখুন বা একটি সংরক্ষিত template ব্যবহার করুন, তারপর সময়সূচী করুন। WhatsApp, Email এবং SMS ক্যাম্পেইন বার্তাগুলিকে সারিতে রাখে (প্রতি বার্তায় ওয়ালেট চার্জ করা হয়)। একটি সামাজিক চ্যানেল বেছে নিলে পরিবর্তে Planner-এ একটি বিনামূল্যের নির্ধারিত পোস্ট তৈরি হয় — কোনো ওয়ালেট চার্জ নেই।",
    "q_es": "¿Cómo creo una campaña?",
    "a_es": "Abra Campaigns, ponga un nombre, elija cualquiera de los 13 channels, escriba su mensaje o use un template guardado, y luego prográmela. Las campañas de WhatsApp, Email y SMS ponen los mensajes en cola (la billetera se cobra por mensaje). Elegir un canal social crea en su lugar una publicación programada gratuita en el Planner — sin cargo a la billetera.",
    "q_fr": "Comment créer une campagne ?",
    "a_fr": "Ouvrez Campaigns, définissez un nom, choisissez l'un des 13 channels, rédigez votre message ou utilisez un template enregistré, puis programmez-la. Les campagnes WhatsApp, Email et SMS mettent les messages en file d'attente (le portefeuille est débité par message). Choisir un canal social crée à la place une publication programmée gratuite dans le Planner — sans frais de portefeuille.",
    "q_pt": "Como crio uma campanha?",
    "a_pt": "Abra Campaigns, defina um nome, escolha qualquer um dos 13 channels, escreva sua mensagem ou use um template salvo e depois agende-a. As campanhas de WhatsApp, Email e SMS colocam as mensagens na fila (a carteira é cobrada por mensagem). Escolher um canal social cria, em vez disso, uma publicação agendada gratuita no Planner — sem cobrança na carteira.",
    "q_tr": "Kampanya nasıl oluştururum?",
    "a_tr": "Campaigns'u açın, bir ad belirleyin, 13 channels arasından herhangi birini seçin, mesajınızı yazın veya kaydedilmiş bir template kullanın, ardından zamanlayın. WhatsApp, Email ve SMS kampanyaları mesajları sıraya alır (cüzdan mesaj başına ücretlendirilir). Sosyal kanal seçmek bunun yerine Planner'da ücretsiz zamanlanmış bir gönderi oluşturur — cüzdan ücreti yoktur.",
    "q_id": "Bagaimana cara membuat kampanye?",
    "a_id": "Buka Campaigns, atur nama, pilih salah satu dari 13 channels, tulis pesan Anda atau gunakan template tersimpan, lalu jadwalkan. Kampanye WhatsApp, Email, dan SMS mengantrekan pesan (dompet dikenakan biaya per pesan). Memilih saluran sosial justru membuat postingan terjadwal gratis di Planner — tanpa biaya dompet.",
    "q_zh": "如何创建营销活动？",
    "a_zh": "打开Campaigns，设置名称，从13 channels中选择任意渠道，撰写消息或使用已保存的template，然后安排发送。WhatsApp、Email和SMS营销活动会将消息排队（钱包按每条消息扣费）。选择社交渠道则会在Planner中创建免费的定时帖子——不收取钱包费用。",
    "q_ru": "Как создать кампанию?",
    "a_ru": "Откройте Campaigns, задайте имя, выберите любой из 13 channels, напишите сообщение или используйте сохранённый template, затем запланируйте. Кампании WhatsApp, Email и SMS ставят сообщения в очередь (кошелёк списывается за сообщение). Выбор социального канала создаёт вместо этого бесплатный запланированный пост в Planner — без списания с кошелька.",
    "q_de": "Wie erstelle ich eine Kampagne?",
    "a_de": "Öffnen Sie Campaigns, legen Sie einen Namen fest, wählen Sie einen der 13 channels, schreiben Sie Ihre Nachricht oder verwenden Sie ein gespeichertes Template und planen Sie sie dann. WhatsApp-, Email- und SMS-Kampagnen stellen Nachrichten in die Warteschlange (das Wallet wird pro Nachricht belastet). Die Wahl eines sozialen Kanals erstellt stattdessen einen kostenlosen geplanten Beitrag im Planner — ohne Wallet-Gebühr.",
    "q_ja": "キャンペーンを作成するにはどうすればよいですか？",
    "a_ja": "Campaignsを開き、名前を設定し、13 channelsから任意のチャネルを選択し、メッセージを書くか保存済みのtemplateを使用してからスケジュールします。WhatsApp、Email、SMSのキャンペーンはメッセージをキューに入れます（ウォレットはメッセージごとに課金されます）。ソーシャルチャネルを選択すると、代わりにPlannerに無料のスケジュール投稿が作成されます。ウォレット課金はありません。"
  },
  {
    "id": "campaigns_cost",
    "cat": "Campaigns",
    "kw": [
      "cost",
      "price",
      "calculation",
      "how much",
      "charges"
    ],
    "q": "How is campaign cost calculated?",
    "a": "Opt-in contacts × per-message rate for the channel. The calculation box shows total cost, your wallet balance and balance after sending — before you confirm. Your wallet is deducted per message sent.",
    "q_ur": "مہم کی لاگت کیسے نکلتی ہے؟",
    "a_ur": "Opt-in رابطے × چینل کی فی پیغام قیمت۔ تصدیق سے پہلے calculation box کل لاگت، والیٹ بیلنس اور بعد کا بیلنس دکھاتا ہے۔ بھیجے گئے ہر پیغام پر والیٹ سے کٹوتی ہوتی ہے۔",
    "q_ar": "كيف تُحسب تكلفة الحملة؟",
    "a_ar": "جهات الاتصال التي اختارت الاشتراك × سعر الرسالة الواحدة للقناة. يعرض مربع الحساب التكلفة الإجمالية ورصيد محفظتك والرصيد بعد الإرسال — قبل التأكيد. تُخصم محفظتك لكل رسالة مرسلة.",
    "q_fa": "هزینه کمپین چگونه محاسبه می‌شود؟",
    "a_fa": "مخاطبان opt-in × نرخ هر پیام برای کانال. جعبه محاسبه هزینه کل، موجودی کیف پول و موجودی پس از ارسال را پیش از تأیید نشان می‌دهد. کیف پول شما برای هر پیام ارسال‌شده شارژ می‌شود.",
    "q_hi": "अभियान की लागत कैसे गिनी जाती है?",
    "a_hi": "Opt-in संपर्क × चैनल के लिए प्रति-संदेश दर। गणना बॉक्स पुष्टि से पहले कुल लागत, आपका वॉलेट बैलेंस और भेजने के बाद का बैलेंस दिखाता है। आपके वॉलेट से प्रति भेजा गया संदेश कटौती होती है।",
    "q_bn": "ক্যাম্পেইনের খরচ কীভাবে গণনা করা হয়?",
    "a_bn": "Opt-in যোগাযোগ × চ্যানেলের প্রতি-বার্তার হার। গণনার বাক্সটি নিশ্চিত করার আগে মোট খরচ, আপনার ওয়ালেট ব্যালেন্স এবং পাঠানোর পরের ব্যালেন্স দেখায়। প্রতি পাঠানো বার্তার জন্য আপনার ওয়ালেট থেকে কাটা হয়।",
    "q_es": "¿Cómo se calcula el costo de la campaña?",
    "a_es": "Contactos opt-in × tarifa por mensaje del canal. El cuadro de cálculo muestra el costo total, su saldo de billetera y el saldo después del envío — antes de confirmar. Su billetera se descuenta por mensaje enviado.",
    "q_fr": "Comment le coût de la campagne est-il calculé ?",
    "a_fr": "Contacts opt-in × tarif par message du canal. La boîte de calcul affiche le coût total, le solde de votre portefeuille et le solde après envoi — avant confirmation. Votre portefeuille est débité par message envoyé.",
    "q_pt": "Como o custo da campanha é calculado?",
    "a_pt": "Contatos opt-in × taxa por mensagem do canal. A caixa de cálculo mostra o custo total, o saldo da sua carteira e o saldo após o envio — antes de confirmar. Sua carteira é debitada por mensagem enviada.",
    "q_tr": "Kampanya maliyeti nasıl hesaplanır?",
    "a_tr": "Opt-in kişiler × kanal için mesaj başına ücret. Hesaplama kutusu onaylamadan önce toplam maliyeti, cüzdan bakiyenizi ve gönderim sonrası bakiyeyi gösterir. Cüzdanınızdan gönderilen mesaj başına kesinti yapılır.",
    "q_id": "Bagaimana biaya kampanye dihitung?",
    "a_id": "Kontak opt-in × tarif per pesan untuk saluran tersebut. Kotak perhitungan menunjukkan total biaya, saldo dompet Anda, dan saldo setelah pengiriman — sebelum Anda mengonfirmasi. Dompet Anda dipotong per pesan yang dikirim.",
    "q_zh": "营销活动费用如何计算？",
    "a_zh": "Opt-in联系人 × 该渠道的每条消息费率。计算框会在确认前显示总费用、您的钱包余额和发送后的余额。您的钱包按每条已发送消息扣费。",
    "q_ru": "Как рассчитывается стоимость кампании?",
    "a_ru": "Контакты opt-in × тариф за сообщение для канала. Окно расчёта показывает общую стоимость, баланс кошелька и баланс после отправки — до подтверждения. Кошелёк списывается за каждое отправленное сообщение.",
    "q_de": "Wie werden die Kampagnenkosten berechnet?",
    "a_de": "Opt-in-Kontakte × Preis pro Nachricht für den Kanal. Das Berechnungsfeld zeigt vor der Bestätigung die Gesamtkosten, Ihr Wallet-Guthaben und das Guthaben nach dem Versand. Ihr Wallet wird pro gesendeter Nachricht belastet.",
    "q_ja": "キャンペーンの費用はどのように計算されますか？",
    "a_ja": "Opt-in連絡先 × チャネルのメッセージ単価です。計算ボックスには、確認前に合計費用、ウォレット残高、送信後の残高が表示されます。ウォレットは送信されたメッセージごとに差し引かれます。"
  },
  {
    "id": "campaigns_schedule",
    "cat": "Campaigns",
    "kw": [
      "schedule",
      "scheduling",
      "time",
      "date",
      "later"
    ],
    "q": "How do I schedule a campaign?",
    "a": "In the campaign form, set the date and time. The campaign will queue and send at that time. You can pause or resume it anytime from the Campaigns page.",
    "q_ur": "مہم شیڈول کیسے کروں؟",
    "a_ur": "مہم فارم میں تاریخ اور وقت سیٹ کریں۔ مہم اس وقت قطار میں لگ کر بھیجی جائے گی۔ Campaigns پیج سے کسی بھی وقت pause یا resume کر سکتے ہیں۔",
    "q_ar": "كيف أجدول حملة؟",
    "a_ar": "في نموذج الحملة، حدد التاريخ والوقت. ستدخل الحملة قائمة الانتظار وتُرسل في ذلك الوقت. يمكنك إيقافها مؤقتاً أو استئنافها في أي وقت من صفحة Campaigns.",
    "q_fa": "چگونه کمپین را زمان‌بندی کنم؟",
    "a_fa": "در فرم کمپین، تاریخ و زمان را تعیین کنید. کمپین در صف قرار می‌گیرد و در آن زمان ارسال می‌شود. می‌توانید هر زمان از صفحه Campaigns آن را متوقف یا ادامه دهید.",
    "q_hi": "मैं अभियान कैसे शेड्यूल करूँ?",
    "a_hi": "अभियान फ़ॉर्म में तारीख और समय सेट करें। अभियान कतार में लगेगा और उस समय भेजा जाएगा। आप Campaigns पेज से कभी भी उसे रोक या फिर से शुरू कर सकते हैं।",
    "q_bn": "আমি কীভাবে একটি ক্যাম্পেইন সময়সূচী করব?",
    "a_bn": "ক্যাম্পেইন ফর্মে তারিখ ও সময় সেট করুন। ক্যাম্পেইনটি সারিতে যাবে এবং সেই সময়ে পাঠানো হবে। আপনি Campaigns পেজ থেকে যেকোনো সময় এটি থামাতে বা আবার শুরু করতে পারেন।",
    "q_es": "¿Cómo programo una campaña?",
    "a_es": "En el formulario de la campaña, fije la fecha y la hora. La campaña entrará en cola y se enviará a esa hora. Puede pausarla o reanudarla cuando quiera desde la página Campaigns.",
    "q_fr": "Comment programmer une campagne ?",
    "a_fr": "Dans le formulaire de campagne, définissez la date et l'heure. La campagne sera mise en file d'attente et envoyée à ce moment-là. Vous pouvez la mettre en pause ou la reprendre à tout moment depuis la page Campaigns.",
    "q_pt": "Como agendo uma campanha?",
    "a_pt": "No formulário da campanha, defina a data e a hora. A campanha entrará na fila e será enviada nesse horário. Você pode pausá-la ou retomá-la a qualquer momento na página Campaigns.",
    "q_tr": "Kampanya nasıl zamanlanır?",
    "a_tr": "Kampanya formunda tarih ve saati belirleyin. Kampanya sıraya girer ve o saatte gönderilir. Campaigns sayfasından istediğiniz zaman duraklatabilir veya devam ettirebilirsiniz.",
    "q_id": "Bagaimana cara menjadwalkan kampanye?",
    "a_id": "Di formulir kampanye, atur tanggal dan waktu. Kampanye akan mengantre dan dikirim pada waktu itu. Anda dapat menjeda atau melanjutkannya kapan saja dari halaman Campaigns.",
    "q_zh": "如何安排营销活动？",
    "a_zh": "在营销活动表单中设置日期和时间。营销活动将排队并在该时间发送。您可以随时从Campaigns页面暂停或恢复它。",
    "q_ru": "Как запланировать кампанию?",
    "a_ru": "В форме кампании задайте дату и время. Кампания встанет в очередь и отправится в это время. Вы можете приостановить или возобновить её в любой момент со страницы Campaigns.",
    "q_de": "Wie plane ich eine Kampagne?",
    "a_de": "Legen Sie im Kampagnenformular Datum und Uhrzeit fest. Die Kampagne wird in die Warteschlange gestellt und zu diesem Zeitpunkt gesendet. Sie können sie jederzeit von der Seite Campaigns aus pausieren oder fortsetzen.",
    "q_ja": "キャンペーンをスケジュールするにはどうすればよいですか？",
    "a_ja": "キャンペーンフォームで日付と時刻を設定してください。キャンペーンはキューに入り、その時刻に送信されます。Campaignsページからいつでも一時停止または再開できます。"
  },
  {
    "id": "campaigns_pause",
    "cat": "Campaigns",
    "kw": [
      "pause",
      "resume",
      "stop",
      "cancel campaign"
    ],
    "q": "Can I pause a campaign?",
    "a": "Yes. Open Campaigns and tap Pause on a running campaign. Tap Resume to continue. Sent messages are never sent twice — the software skips them.",
    "q_ur": "کیا مہم pause کر سکتا ہوں؟",
    "a_ur": "جی ہاں۔ Campaigns کھولیں اور چلتی مہم پر Pause دبائیں۔ Resume سے دوبارہ شروع کریں۔ بھیجے گئے پیغامات دوبارہ نہیں بھیجے جاتے۔",
    "q_ar": "هل يمكنني إيقاف حملة مؤقتاً؟",
    "a_ar": "نعم. افتح Campaigns واضغط Pause على الحملة الجارية. اضغط Resume للمتابعة. الرسائل المرسلة لا تُرسل مرتين أبداً — يتخطاها البرنامج.",
    "q_fa": "آیا می‌توانم کمپین را متوقف کنم؟",
    "a_fa": "بله. Campaigns را باز کنید و روی Pause در کمپین در حال اجرا بزنید. برای ادامه روی Resume بزنید. پیام‌های ارسال‌شده هرگز دوباره ارسال نمی‌شوند — نرم‌افزار آن‌ها را رد می‌کند.",
    "q_hi": "क्या मैं अभियान रोक सकता हूँ?",
    "a_hi": "हाँ। Campaigns खोलें और चल रहे अभियान पर Pause दबाएँ। जारी रखने के लिए Resume दबाएँ। भेजे गए संदेश कभी दोबारा नहीं भेजे जाते — सॉफ़्टवेयर उन्हें छोड़ देता है।",
    "q_bn": "আমি কি একটি ক্যাম্পেইন থামাতে পারি?",
    "a_bn": "হ্যাঁ। Campaigns খুলুন এবং চলমান ক্যাম্পেইনে Pause চাপুন। চালিয়ে যেতে Resume চাপুন। পাঠানো বার্তা কখনও দুবার পাঠানো হয় না — সফটওয়্যার সেগুলি এড়িয়ে যায়।",
    "q_es": "¿Puedo pausar una campaña?",
    "a_es": "Sí. Abra Campaigns y toque Pause en una campaña en curso. Toque Resume para continuar. Los mensajes enviados nunca se envían dos veces — el software los omite.",
    "q_fr": "Puis-je mettre une campagne en pause ?",
    "a_fr": "Oui. Ouvrez Campaigns et appuyez sur Pause sur une campagne en cours. Appuyez sur Resume pour continuer. Les messages envoyés ne sont jamais envoyés deux fois — le logiciel les ignore.",
    "q_pt": "Posso pausar uma campanha?",
    "a_pt": "Sim. Abra Campaigns e toque em Pause em uma campanha em andamento. Toque em Resume para continuar. As mensagens enviadas nunca são enviadas duas vezes — o software as ignora.",
    "q_tr": "Kampanyayı duraklatabilir miyim?",
    "a_tr": "Evet. Campaigns'u açın ve devam eden bir kampanyada Pause'a dokunun. Devam etmek için Resume'a dokunun. Gönderilen mesajlar asla iki kez gönderilmez — yazılım onları atlar.",
    "q_id": "Bisakah saya menjeda kampanye?",
    "a_id": "Ya. Buka Campaigns dan ketuk Pause pada kampanye yang sedang berjalan. Ketuk Resume untuk melanjutkan. Pesan yang terkirim tidak pernah dikirim dua kali — perangkat lunak melewatinya.",
    "q_zh": "我可以暂停营销活动吗？",
    "a_zh": "可以。打开Campaigns并点击正在运行的营销活动上的Pause。点击Resume继续。已发送的消息永远不会重复发送——软件会跳过它们。",
    "q_ru": "Можно ли приостановить кампанию?",
    "a_ru": "Да. Откройте Campaigns и нажмите Pause на выполняющейся кампании. Нажмите Resume, чтобы продолжить. Отправленные сообщения никогда не отправляются дважды — программа пропускает их.",
    "q_de": "Kann ich eine Kampagne pausieren?",
    "a_de": "Ja. Öffnen Sie Campaigns und tippen Sie bei einer laufenden Kampagne auf Pause. Tippen Sie auf Resume, um fortzufahren. Gesendete Nachrichten werden nie zweimal gesendet — die Software überspringt sie.",
    "q_ja": "キャンペーンを一時停止できますか？",
    "a_ja": "はい。Campaignsを開き、実行中のキャンペーンでPauseをタップしてください。再開するにはResumeをタップします。送信済みのメッセージが二度送信されることはありません。ソフトウェアがスキップします。"
  },
  {
    "id": "wallet",
    "cat": "Wallet & Payments",
    "kw": [
      "wallet",
      "recharge",
      "balance",
      "top up",
      "add money"
    ],
    "q": "How do I recharge my wallet?",
    "a": "Your wallet pays for message usage. Recharge it from the Dashboard or Subscription page. Campaigns need wallet balance — without it, sending is blocked.",
    "q_ur": "والیٹ ری چارج کیسے کروں؟",
    "a_ur": "آپ کا والیٹ پیغامات کی ادائیگی کے لیے ہے۔ ڈیش بورڈ یا Subscription پیج سے ری چارج کریں۔ مہمات کے لیے والیٹ بیلنس ضروری ہے۔",
    "q_ar": "كيف أشحن محفظتي؟",
    "a_ar": "محفظتك تدفع مقابل استخدام الرسائل. اشحنها من Dashboard أو صفحة Subscription. Campaigns تحتاج رصيداً في المحفظة — بدونه، يُمنع الإرسال.",
    "q_fa": "چگونه کیف پول خود را شارژ کنم؟",
    "a_fa": "کیف پول شما هزینه استفاده از پیام‌ها را می‌پردازد. آن را از Dashboard یا صفحه Subscription شارژ کنید. Campaigns به موجودی کیف پول نیاز دارند — بدون آن، ارسال مسدود می‌شود.",
    "q_hi": "मैं अपना वॉलेट कैसे रिचार्ज करूँ?",
    "a_hi": "आपका वॉलेट संदेश उपयोग के लिए भुगतान करता है। उसे Dashboard या Subscription पेज से रिचार्ज करें। Campaigns को वॉलेट बैलेंस चाहिए — उसके बिना भेजना अवरुद्ध है।",
    "q_bn": "আমি কীভাবে আমার ওয়ালেট রিচার্জ করব?",
    "a_bn": "আপনার ওয়ালেট বার্তা ব্যবহারের জন্য অর্থ প্রদান করে। Dashboard বা Subscription পেজ থেকে এটি রিচার্জ করুন। Campaigns-এর জন্য ওয়ালেট ব্যালেন্স প্রয়োজন — এটি ছাড়া পাঠানো বন্ধ থাকে।",
    "q_es": "¿Cómo recargo mi billetera?",
    "a_es": "Su billetera paga el uso de mensajes. Recárguela desde el Dashboard o la página Subscription. Campaigns necesitan saldo en la billetera — sin él, el envío está bloqueado.",
    "q_fr": "Comment recharger mon portefeuille ?",
    "a_fr": "Votre portefeuille paie l'utilisation des messages. Rechargez-le depuis le Dashboard ou la page Subscription. Campaigns ont besoin d'un solde de portefeuille — sans lui, l'envoi est bloqué.",
    "q_pt": "Como recarrego minha carteira?",
    "a_pt": "Sua carteira paga pelo uso de mensagens. Recarregue-a no Dashboard ou na página Subscription. Campaigns precisam de saldo na carteira — sem ele, o envio é bloqueado.",
    "q_tr": "Cüzdanımı nasıl yüklerim?",
    "a_tr": "Cüzdanınız mesaj kullanımı için ödeme yapar. Dashboard veya Subscription sayfasından yükleyin. Campaigns cüzdan bakiyesi gerektirir — olmadan gönderim engellenir.",
    "q_id": "Bagaimana cara mengisi ulang dompet saya?",
    "a_id": "Dompet Anda membayar penggunaan pesan. Isi ulang dari Dashboard atau halaman Subscription. Campaigns membutuhkan saldo dompet — tanpanya, pengiriman diblokir.",
    "q_zh": "如何给钱包充值？",
    "a_zh": "您的钱包用于支付消息费用。从Dashboard或Subscription页面充值。Campaigns需要钱包余额——没有余额，发送将被阻止。",
    "q_ru": "Как пополнить кошелёк?",
    "a_ru": "Ваш кошелёк оплачивает использование сообщений. Пополните его с Dashboard или со страницы Subscription. Campaigns нужен баланс кошелька — без него отправка заблокирована.",
    "q_de": "Wie lade ich mein Wallet auf?",
    "a_de": "Ihr Wallet bezahlt die Nachrichtennutzung. Laden Sie es über das Dashboard oder die Seite Subscription auf. Campaigns benötigen Wallet-Guthaben — ohne Guthaben ist der Versand blockiert.",
    "q_ja": "ウォレットにチャージするにはどうすればよいですか？",
    "a_ja": "ウォレットはメッセージ利用料の支払いに使います。DashboardまたはSubscriptionページからチャージしてください。Campaignsにはウォレット残高が必要です。残高がないと送信はブロックされます."
  },
  {
    "id": "trial",
    "cat": "Plans & Billing",
    "kw": [
      "trial",
      "free trial",
      "14 days",
      "test"
    ],
    "q": "How does the 14-day trial work?",
    "a": "New businesses get a 14-day trial with limited features. Broadcast is locked except 5 test messages. Subscribe to unlock full sending.",
    "q_ur": "14 دن کا ٹرائل کیسے کام کرتا ہے؟",
    "a_ur": "نئے کاروبار کو 14 دن کا ٹرائل ملتا ہے۔ Broadcast بند ہوتی ہے سوائے 5 ٹیسٹ پیغامات کے۔ مکمل بھیجنے کے لیے سبسکرائب کریں۔",
    "q_ar": "كيف تعمل التجربة المجانية لمدة 14-day؟",
    "a_ar": "تحصل الأنشطة التجارية الجديدة على تجربة 14-day بميزات محدودة. البث مقفل باستثناء 5 test messages. اشترك لفتح الإرسال الكامل.",
    "q_fa": "دوره آزمایشی 14-day چگونه کار می‌کند؟",
    "a_fa": "کسب‌وکارهای جدید یک دوره آزمایشی 14-day با امکانات محدود دریافت می‌کنند. ارسال انبوه قفل است، به‌جز 5 test messages. برای باز کردن ارسال کامل، اشتراک بگیرید.",
    "q_hi": "14-day ट्रायल कैसे काम करता है?",
    "a_hi": "नए व्यवसायों को सीमित सुविधाओं के साथ 14-day ट्रायल मिलता है। प्रसारण 5 test messages को छोड़कर लॉक है। पूर्ण भेजने को अनलॉक करने के लिए सब्सक्राइब करें।",
    "q_bn": "14-day ট্রায়াল কীভাবে কাজ করে?",
    "a_bn": "নতুন ব্যবসাগুলি সীমিত বৈশিষ্ট্য সহ 14-day ট্রায়াল পায়। সম্প্রচার 5 test messages ছাড়া লক থাকে। সম্পূর্ণ পাঠানো আনলক করতে সাবস্ক্রাইব করুন।",
    "q_es": "¿Cómo funciona la prueba de 14-day?",
    "a_es": "Los negocios nuevos reciben una prueba de 14-day con funciones limitadas. La difusión está bloqueada excepto 5 test messages. Suscríbase para desbloquear el envío completo.",
    "q_fr": "Comment fonctionne l'essai de 14-day ?",
    "a_fr": "Les nouvelles entreprises reçoivent un essai de 14-day avec des fonctionnalités limitées. La diffusion est verrouillée sauf 5 test messages. Abonnez-vous pour débloquer l'envoi complet.",
    "q_pt": "Como funciona o teste de 14-day?",
    "a_pt": "Novas empresas recebem um teste de 14-day com recursos limitados. A transmissão fica bloqueada, exceto 5 test messages. Assine para desbloquear o envio completo.",
    "q_tr": "14-day deneme nasıl çalışır?",
    "a_tr": "Yeni işletmeler sınırlı özelliklerle 14-day deneme alır. Yayın, 5 test messages dışında kilitlidir. Tam gönderimi açmak için abone olun.",
    "q_id": "Bagaimana cara kerja uji coba 14-day?",
    "a_id": "Bisnis baru mendapatkan uji coba 14-day dengan fitur terbatas. Siaran terkunci kecuali 5 test messages. Berlangganan untuk membuka pengiriman penuh.",
    "q_zh": "14-day试用如何工作？",
    "a_zh": "新企业可获得功能有限的14-day试用。除5 test messages外，群发功能处于锁定状态。订阅以解锁完整发送功能。",
    "q_ru": "Как работает пробный период 14-day?",
    "a_ru": "Новые компании получают пробный период 14-day с ограниченными функциями. Рассылка заблокирована, кроме 5 test messages. Оформите подписку, чтобы разблокировать полную отправку.",
    "q_de": "Wie funktioniert die 14-day-Testphase?",
    "a_de": "Neue Unternehmen erhalten eine 14-day-Testphase mit eingeschränkten Funktionen. Der Versand ist gesperrt, außer 5 test messages. Abonnieren Sie, um den vollständigen Versand freizuschalten.",
    "q_ja": "14-dayトライアルはどのように機能しますか？",
    "a_ja": "新しい事業には、機能限定の14-dayトライアルが提供されます。ブロードキャストは5 test messagesを除きロックされています。フル送信を解除するにはサブスクライブしてください。"
  },
  {
    "id": "composer",
    "cat": "Campaigns",
    "kw": [
      "composer",
      "ai composer",
      "draft",
      "write",
      "caption"
    ],
    "q": "What is AI Composer?",
    "a": "AI Composer drafts messages in 15 languages with correct RTL, spell check, voice drafting and an image compressor. It also has ready-made templates and saves drafts.",
    "q_ur": "AI Composer کیا ہے؟",
    "a_ur": "AI Composer 15 زبانوں میں پیغامات لکھتا ہے، RTL، سپیل چیک، وائس ڈرافٹنگ اور امیج کمپریسر کے ساتھ۔ تیار شدہ ٹیمپلیٹس اور ڈرافٹ سیو بھی ہے۔",
    "q_ar": "ما هو AI Composer؟",
    "a_ar": "AI Composer يصيغ الرسائل بـ 15 languages مع RTL صحيح، وتدقيق إملائي، وصياغة صوتية، وضاغط صور. ويحتوي أيضاً على templates جاهزة ويحفظ المسودات.",
    "q_fa": "AI Composer چیست؟",
    "a_fa": "AI Composer پیام‌ها را به 15 languages با RTL صحیح، غلط‌یاب املایی، پیش‌نویس صوتی و فشرده‌ساز تصویر می‌نویسد. همچنین templateهای آماده دارد و پیش‌نویس‌ها را ذخیره می‌کند.",
    "q_hi": "AI Composer क्या है?",
    "a_hi": "AI Composer सही RTL के साथ 15 languages में संदेश लिखता है, वर्तनी जाँच, वॉइस ड्राफ्टिंग और इमेज कंप्रेसर के साथ। इसमें तैयार template भी हैं और ड्राफ्ट सहेजे जाते हैं।",
    "q_bn": "AI Composer কী?",
    "a_bn": "AI Composer সঠিক RTL সহ 15 languages-এ বার্তা লেখে, বানান পরীক্ষা, ভয়েস ড্রাফটিং এবং ছবি কম্প্রেসর সহ। এতে প্রস্তুত template-ও রয়েছে এবং খসড়া সংরক্ষণ করে।",
    "q_es": "¿Qué es AI Composer?",
    "a_es": "AI Composer redacta mensajes en 15 languages con RTL correcto, corrección ortográfica, redacción por voz y un compresor de imágenes. También tiene templates listos y guarda borradores.",
    "q_fr": "Qu'est-ce que AI Composer ?",
    "a_fr": "AI Composer rédige des messages en 15 languages avec un RTL correct, une vérification orthographique, une rédaction vocale et un compresseur d'images. Il contient aussi des templates prêts à l'emploi et enregistre les brouillons.",
    "q_pt": "O que é o AI Composer?",
    "a_pt": "O AI Composer redige mensagens em 15 languages com RTL correto, verificação ortográfica, redação por voz e um compressor de imagens. Também tem templates prontos e salva rascunhos.",
    "q_tr": "AI Composer nedir?",
    "a_tr": "AI Composer, doğru RTL ile 15 languages dilinde mesajlar yazar; yazım denetimi, sesli taslak ve görsel sıkıştırıcı içerir. Ayrıca hazır template'ler vardır ve taslakları kaydeder.",
    "q_id": "Apa itu AI Composer?",
    "a_id": "AI Composer menulis pesan dalam 15 languages dengan RTL yang benar, pemeriksaan ejaan, penulisan suara, dan kompresor gambar. Ia juga memiliki template siap pakai dan menyimpan draf.",
    "q_zh": "什么是AI Composer？",
    "a_zh": "AI Composer能以15 languages撰写消息，并支持正确的RTL、拼写检查、语音起草和图片压缩。它还有现成的template，并可保存草稿。",
    "q_ru": "Что такое AI Composer?",
    "a_ru": "AI Composer пишет сообщения на 15 languages с правильным RTL, проверкой орфографии, голосовым черновиком и компрессором изображений. В нём также есть готовые template, и он сохраняет черновики.",
    "q_de": "Was ist der AI Composer?",
    "a_de": "Der AI Composer verfasst Nachrichten in 15 languages mit korrektem RTL, Rechtschreibprüfung, Sprachentwurf und einem Bildkomprimierer. Er enthält außerdem fertige Templates und speichert Entwürfe.",
    "q_ja": "AI Composerとは何ですか？",
    "a_ja": "AI Composerは、正しいRTLで15 languagesのメッセージを作成します。スペルチェック、音声下書き、画像圧縮機能を備えています。既製のtemplateもあり、下書きを保存できます。"
  },
  {
    "id": "voice",
    "cat": "Campaigns",
    "kw": [
      "voice",
      "mic",
      "speak",
      "talk",
      "dictate"
    ],
    "q": "How does voice work in the software?",
    "a": "Tap the 🎙️ mic button next to any message, caption, reply or search box and speak — your words appear as text. The Support AI bot also listens: tap its 🎙️ button, ask your question by voice, and it answers in your language — and speaks the answer aloud (tap 🔊 to mute it). Chrome browser works best.",
    "q_ur": "سافٹ ویئر میں وائس کیسے کام کرتی ہے؟",
    "a_ur": "کسی بھی پیغام، کیپشن، جواب یا سرچ باکس کے ساتھ 🎙️ mic بٹن دبائیں اور بولیں — آپ کے الفاظ متن بن جائیں گے۔ Support AI bot بھی سنتا ہے: اس کا 🎙️ بٹن دبائیں، وائس سے سوال پوچھیں، اور وہ آپ کی زبان میں جواب دے گا — اور جواب بول کر بھی سنائے گا (خاموش کرنے کے لیے 🔊 دبائیں)۔ Chrome بہترین ہے۔",
    "q_ar": "كيف يعمل الصوت في البرنامج؟",
    "a_ar": "اضغط زر الميكروفون 🎙️ بجانب أي رسالة أو تعليق أو رد أو مربع بحث وتحدث — ستظهر كلماتك كنص. بوت Support AI يستمع أيضاً: اضغط زر 🎙️ الخاص به، واسأل سؤالك بالصوت، وسيجيب بلغتك — وينطق الإجابة بصوت عالٍ (اضغط 🔊 لكتمه). متصفح Chrome يعمل بشكل أفضل.",
    "q_fa": "صدا در نرم‌افزار چگونه کار می‌کند؟",
    "a_fa": "دکمه میکروفون 🎙️ کنار هر پیام، کپشن، پاسخ یا جعبه جستجو را بزنید و صحبت کنید — کلمات شما به‌صورت متن ظاهر می‌شوند. ربات Support AI هم گوش می‌دهد: دکمه 🎙️ آن را بزنید، سؤال خود را با صدا بپرسید، و به زبان شما پاسخ می‌دهد — و پاسخ را با صدای بلند می‌خواند (برای بی‌صدا کردن 🔊 را بزنید). مرورگر Chrome بهترین کارکرد را دارد.",
    "q_hi": "सॉफ़्टवेयर में वॉइस कैसे काम करती है?",
    "a_hi": "किसी भी संदेश, कैप्शन, उत्तर या खोज बॉक्स के बगल में 🎙️ माइक बटन दबाएँ और बोलें — आपके शब्द टेक्स्ट बन जाएँगे। Support AI बॉट भी सुनता है: उसका 🎙️ बटन दबाएँ, अपना प्रश्न वॉइस से पूछें, और वह आपकी भाषा में उत्तर देगा — और उत्तर ज़ोर से बोलेगा भी (म्यूट करने के लिए 🔊 दबाएँ)। Chrome ब्राउज़र सबसे अच्छा काम करता है।",
    "q_bn": "সফটওয়্যারে ভয়েস কীভাবে কাজ করে?",
    "a_bn": "যেকোনো বার্তা, ক্যাপশন, উত্তর বা অনুসন্ধান বাক্সের পাশে 🎙️ মাইক বোতাম চাপুন এবং বলুন — আপনার শব্দগুলি টেক্সট হয়ে যাবে। Support AI বটও শোনে: এর 🎙️ বোতাম চাপুন, ভয়েসে আপনার প্রশ্ন জিজ্ঞাসা করুন, এবং এটি আপনার ভাষায় উত্তর দেবে — এবং উত্তরটি জোরে বলেও শোনাবে (নীরব করতে 🔊 চাপুন)। Chrome ব্রাউজার সবচেয়ে ভালো কাজ করে।",
    "q_es": "¿Cómo funciona la voz en el software?",
    "a_es": "Toque el botón de micrófono 🎙️ junto a cualquier mensaje, título, respuesta o cuadro de búsqueda y hable — sus palabras aparecerán como texto. El bot Support AI también escucha: toque su botón 🎙️, pregunte por voz, y responderá en su idioma — y dirá la respuesta en voz alta (toque 🔊 para silenciarlo). El navegador Chrome funciona mejor.",
    "q_fr": "Comment fonctionne la voix dans le logiciel ?",
    "a_fr": "Appuyez sur le bouton micro 🎙️ à côté de n'importe quel message, légende, réponse ou champ de recherche et parlez — vos mots apparaîtront sous forme de texte. Le bot Support AI écoute aussi : appuyez sur son bouton 🎙️, posez votre question à voix haute, et il répondra dans votre langue — et dira la réponse à voix haute (appuyez sur 🔊 pour le mettre en sourdine). Le navigateur Chrome fonctionne le mieux.",
    "q_pt": "Como a voz funciona no software?",
    "a_pt": "Toque no botão de microfone 🎙️ ao lado de qualquer mensagem, legenda, resposta ou caixa de pesquisa e fale — suas palavras aparecerão como texto. O bot Support AI também ouve: toque no botão 🎙️ dele, pergunte por voz, e ele responderá no seu idioma — e dirá a resposta em voz alta (toque em 🔊 para silenciá-lo). O navegador Chrome funciona melhor.",
    "q_tr": "Yazılımda ses nasıl çalışır?",
    "a_tr": "Herhangi bir mesaj, başlık, yanıt veya arama kutusunun yanındaki 🎙️ mikrofon düğmesine dokunun ve konuşun — sözleriniz metin olarak görünür. Support AI botu da dinler: 🎙️ düğmesine dokunun, sorunuzu sesle sorun; bot dilinizde yanıt verir — ve yanıtı sesli olarak da söyler (sessize almak için 🔊 düğmesine dokunun). Chrome tarayıcısı en iyi çalışır.",
    "q_id": "Bagaimana cara kerja suara dalam perangkat lunak?",
    "a_id": "Ketuk tombol mikrofon 🎙️ di samping pesan, keterangan, balasan, atau kotak pencarian apa pun dan bicaralah — kata-kata Anda akan muncul sebagai teks. Bot Support AI juga mendengarkan: ketuk tombol 🎙️-nya, tanyakan pertanyaan Anda dengan suara, dan bot akan menjawab dalam bahasa Anda — dan mengucapkan jawabannya dengan lantang (ketuk 🔊 untuk membisukannya). Browser Chrome bekerja paling baik.",
    "q_zh": "软件中的语音如何工作？",
    "a_zh": "点击任何消息、标题、回复或搜索框旁边的🎙️麦克风按钮并说话——您的话语将显示为文本。Support AI机器人也会聆听：点击它的🎙️按钮，用语音提问，它会用您的语言回答——并大声读出答案（点击🔊可静音）。Chrome浏览器效果最佳。",
    "q_ru": "Как работает голос в программе?",
    "a_ru": "Нажмите кнопку микрофона 🎙️ рядом с любым сообщением, подписью, ответом или полем поиска и говорите — ваши слова появятся в виде текста. Бот Support AI тоже слушает: нажмите его кнопку 🎙️, задайте вопрос голосом, и он ответит на вашем языке — и произнесёт ответ вслух (нажмите 🔊, чтобы выключить звук). Лучше всего работает браузер Chrome.",
    "q_de": "Wie funktioniert Sprache in der Software?",
    "a_de": "Tippen Sie auf die Mikrofontaste 🎙️ neben einer beliebigen Nachricht, Bildunterschrift, Antwort oder einem Suchfeld und sprechen Sie — Ihre Worte erscheinen als Text. Auch der Support AI-Bot hört zu: Tippen Sie auf seine 🎙️-Taste, stellen Sie Ihre Frage per Sprache, und er antwortet in Ihrer Sprache — und spricht die Antwort laut vor (tippen Sie auf 🔊, um ihn stummzuschalten). Der Browser Chrome funktioniert am besten.",
    "q_ja": "ソフトウェアで音声はどのように機能しますか？",
    "a_ja": "メッセージ、キャプション、返信、検索ボックスの横にある🎙️マイクボタンをタップして話してください。言葉がテキストとして表示されます。Support AIボットも聞いています。🎙️ボタンをタップして音声で質問すると、あなたの言語で回答し、回答を音声で読み上げます（ミュートするには🔊をタップ）。Chromeブラウザが最適です。"
  },
  {
    "id": "inbox",
    "cat": "Campaigns",
    "kw": [
      "inbox",
      "reply",
      "replies",
      "chat",
      "messages"
    ],
    "q": "How does the Inbox work?",
    "a": "The Inbox has three panels: chat list, conversation bubbles and contact details. Replies you send are queued and delivered once the channel is connected. Tap the 🎙️ mic button to dictate your reply by voice.",
    "q_ur": "Inbox کیسے کام کرتا ہے؟",
    "a_ur": "Inbox میں تین پینل ہیں: چیٹ لسٹ، گفتگو اور رابطے کی تفصیل۔ آپ کے جوابات قطار میں لگ کر چینل کنیکٹ ہونے پر بھیجے جاتے ہیں۔ جواب وائس سے لکھنے کے لیے 🎙️ mic بٹن دبائیں۔",
    "q_ar": "كيف يعمل Inbox؟",
    "a_ar": "يحتوي Inbox على ثلاث لوحات: قائمة المحادثات، وفقاعات المحادثة، وتفاصيل جهة الاتصال. الردود التي ترسلها تدخل قائمة الانتظار وتُسلَّم بمجرد اتصال القناة. اضغط زر الميكروفون 🎙️ لإملاء ردك بالصوت.",
    "q_fa": "Inbox چگونه کار می‌کند؟",
    "a_fa": "Inbox سه پنل دارد: فهرست گفتگوها، حباب‌های گفتگو و جزئیات مخاطب. پاسخ‌هایی که می‌فرستید در صف قرار می‌گیرند و پس از اتصال کانال تحویل داده می‌شوند. برای دیکته پاسخ با صدا، دکمه میکروفون 🎙️ را بزنید.",
    "q_hi": "Inbox कैसे काम करता है?",
    "a_hi": "Inbox में तीन पैनल हैं: चैट सूची, बातचीत के बुलबुले और संपर्क विवरण। आपके भेजे गए उत्तर कतार में लगते हैं और चैनल जुड़ने पर पहुँचाए जाते हैं। अपना उत्तर वॉइस से लिखने के लिए 🎙️ माइक बटन दबाएँ।",
    "q_bn": "Inbox কীভাবে কাজ করে?",
    "a_bn": "Inbox-এ তিনটি প্যানেল রয়েছে: চ্যাট তালিকা, কথোপকথনের বুদবুদ এবং যোগাযোগের বিবরণ। আপনার পাঠানো উত্তরগুলি সারিতে যায় এবং চ্যানেল সংযুক্ত হলে পৌঁছে দেওয়া হয়। ভয়েসে আপনার উত্তর লিখতে 🎙️ মাইক বোতাম চাপুন।",
    "q_es": "¿Cómo funciona el Inbox?",
    "a_es": "El Inbox tiene tres paneles: lista de chats, burbujas de conversación y detalles del contacto. Las respuestas que envía entran en cola y se entregan una vez conectado el canal. Toque el botón de micrófono 🎙️ para dictar su respuesta por voz.",
    "q_fr": "Comment fonctionne l'Inbox ?",
    "a_fr": "L'Inbox comporte trois panneaux : liste des discussions, bulles de conversation et détails du contact. Les réponses que vous envoyez sont mises en file d'attente et livrées une fois le canal connecté. Appuyez sur le bouton micro 🎙️ pour dicter votre réponse à voix haute.",
    "q_pt": "Como funciona o Inbox?",
    "a_pt": "O Inbox tem três painéis: lista de conversas, bolhas de conversa e detalhes do contato. As respostas que você envia entram na fila e são entregues quando o canal é conectado. Toque no botão de microfone 🎙️ para ditar sua resposta por voz.",
    "q_tr": "Inbox nasıl çalışır?",
    "a_tr": "Inbox'un üç paneli vardır: sohbet listesi, konuşma baloncukları ve kişi ayrıntıları. Gönderdiğiniz yanıtlar sıraya girer ve kanal bağlandığında teslim edilir. Yanıtınızı sesle yazdırmak için 🎙️ mikrofon düğmesine dokunun.",
    "q_id": "Bagaimana cara kerja Inbox?",
    "a_id": "Inbox memiliki tiga panel: daftar obrolan, gelembung percakapan, dan detail kontak. Balasan yang Anda kirim mengantre dan dikirim setelah saluran terhubung. Ketuk tombol mikrofon 🎙️ untuk mendikte balasan Anda dengan suara.",
    "q_zh": "Inbox如何工作？",
    "a_zh": "Inbox有三个面板：聊天列表、对话气泡和联系人详情。您发送的回复会排队，待渠道连接后送达。点击🎙️麦克风按钮可通过语音口述回复。",
    "q_ru": "Как работает Inbox?",
    "a_ru": "В Inbox три панели: список чатов, облачка беседы и данные контакта. Отправленные вами ответы встают в очередь и доставляются после подключения канала. Нажмите кнопку микрофона 🎙️, чтобы надиктовать ответ голосом.",
    "q_de": "Wie funktioniert der Inbox?",
    "a_de": "Der Inbox hat drei Bereiche: Chatliste, Gesprächsblasen und Kontaktdetails. Antworten, die Sie senden, werden in die Warteschlange gestellt und nach der Kanalverbindung zugestellt. Tippen Sie auf die Mikrofontaste 🎙️, um Ihre Antwort per Sprache zu diktieren.",
    "q_ja": "Inboxはどのように機能しますか？",
    "a_ja": "Inboxには3つのパネルがあります。チャットリスト、会話バブル、連絡先詳細です。送信した返信はキューに入り、チャネルが接続されると配信されます。🎙️マイクボタンをタップすると、返信を音声で入力できます。"
  },
  {
    "id": "reports",
    "cat": "Campaigns",
    "kw": [
      "report",
      "reports",
      "roi",
      "results",
      "stats"
    ],
    "q": "What do Reports show?",
    "a": "Reports is the analysis home for all 13 channels. The All tab shows messaging totals and social totals together. Pick a channel tab — WhatsApp, Email, SMS or any social platform — to see only that channel's analysis: spend, replies and ROI for messaging; posts, views, likes, comments, top posts and best post for social.",
    "q_ur": "Reports میں کیا دکھتا ہے؟",
    "a_ur": "Reports 13 چینلز کا تجزیہ گھر ہے۔ All ٹیب پیغامات اور سوشل کے کل نتائج ایک ساتھ دکھاتا ہے۔ کسی چینل کا ٹیب منتخب کریں — WhatsApp, Email, SMS یا کوئی سوشل پلیٹفارم — صرف اس چینل کا تجزیہ دیکھیں: پیغامات کے لیے خرچ، جوابات اور ROI؛ سوشل کے لیے پوسٹس، Views, Likes, Comments, بہترین پوسٹس اور بہترین پوسٹ۔",
    "q_ar": "ماذا تعرض Reports؟",
    "a_ar": "Reports هي موطن التحليل لجميع 13 channels. يعرض تبويب All إجماليات الرسائل وإجماليات التواصل الاجتماعي معاً. اختر تبويب قناة — WhatsApp أو Email أو SMS أو أي منصة اجتماعية — لترى تحليل تلك القناة فقط: الإنفاق والردود وROI للرسائل؛ والمنشورات والمشاهدات والإعجابات والتعليقات وأفضل المنشورات وأفضل منشور للتواصل الاجتماعي.",
    "q_fa": "Reports چه چیزی نشان می‌دهد؟",
    "a_fa": "Reports خانه تحلیل برای هر 13 channels است. تب All مجموع پیام‌ها و مجموع شبکه‌های اجتماعی را با هم نشان می‌دهد. یک تب کانال را انتخاب کنید — WhatsApp یا Email یا SMS یا هر پلتفرم اجتماعی — تا فقط تحلیل همان کانال را ببینید: هزینه، پاسخ‌ها و ROI برای پیام‌ها؛ پست‌ها، بازدیدها، لایک‌ها، کامنت‌ها، پست‌های برتر و بهترین پست برای شبکه‌های اجتماعی.",
    "q_hi": "Reports क्या दिखाते हैं?",
    "a_hi": "Reports सभी 13 channels के विश्लेषण का घर है। All टैब संदेश कुल और सोशल कुल एक साथ दिखाता है। किसी चैनल का टैब चुनें — WhatsApp, Email, SMS या कोई सोशल प्लेटफ़ॉर्म — ताकि केवल उस चैनल का विश्लेषण देखें: संदेशों के लिए खर्च, उत्तर और ROI; सोशल के लिए पोस्ट, व्यू, लाइक, कमेंट, टॉप पोस्ट और सर्वश्रेष्ठ पोस्ट।",
    "q_bn": "Reports কী দেখায়?",
    "a_bn": "Reports হল সমস্ত 13 channels-এর বিশ্লেষণের আবাস। All ট্যাব বার্তার মোট এবং সামাজিক মোট একসাথে দেখায়। একটি চ্যানেল ট্যাব বেছে নিন — WhatsApp, Email, SMS বা যেকোনো সামাজিক প্ল্যাটফর্ম — শুধুমাত্র সেই চ্যানেলের বিশ্লেষণ দেখতে: বার্তার জন্য খরচ, উত্তর এবং ROI; সামাজিকের জন্য পোস্ট, ভিউ, লাইক, মন্তব্য, শীর্ষ পোস্ট এবং সেরা পোস্ট।",
    "q_es": "¿Qué muestran los Reports?",
    "a_es": "Reports es el hogar del análisis de los 13 channels. La pestaña All muestra los totales de mensajes y los totales sociales juntos. Elija una pestaña de canal — WhatsApp, Email, SMS o cualquier plataforma social — para ver solo el análisis de ese canal: gasto, respuestas y ROI para mensajes; publicaciones, vistas, me gusta, comentarios, publicaciones destacadas y mejor publicación para lo social.",
    "q_fr": "Que montrent les Reports ?",
    "a_fr": "Reports est le centre d'analyse des 13 channels. L'onglet All montre les totaux de messages et les totaux sociaux ensemble. Choisissez un onglet de canal — WhatsApp, Email, SMS ou toute plateforme sociale — pour voir uniquement l'analyse de ce canal : dépenses, réponses et ROI pour les messages ; publications, vues, mentions J'aime, commentaires, meilleures publications et meilleure publication pour le social.",
    "q_pt": "O que os Reports mostram?",
    "a_pt": "Reports é o lar da análise de todos os 13 channels. A aba All mostra os totais de mensagens e os totais sociais juntos. Escolha uma aba de canal — WhatsApp, Email, SMS ou qualquer plataforma social — para ver apenas a análise desse canal: gastos, respostas e ROI para mensagens; publicações, visualizações, curtidas, comentários, principais publicações e melhor publicação para social.",
    "q_tr": "Reports ne gösterir?",
    "a_tr": "Reports, 13 channels kanalının tamamı için analiz merkezidir. All sekmesi mesaj toplamlarını ve sosyal toplamları birlikte gösterir. Yalnızca o kanalın analizini görmek için bir kanal sekmesi seçin — WhatsApp, Email, SMS veya herhangi bir sosyal platform: mesajlar için harcama, yanıtlar ve ROI; sosyal için gönderiler, görüntülemeler, beğeniler, yorumlar, en iyi gönderiler ve en iyi gönderi.",
    "q_id": "Apa yang ditampilkan Reports?",
    "a_id": "Reports adalah rumah analisis untuk semua 13 channels. Tab All menampilkan total pesan dan total sosial bersama-sama. Pilih tab saluran — WhatsApp, Email, SMS, atau platform sosial apa pun — untuk melihat hanya analisis saluran itu: pengeluaran, balasan, dan ROI untuk pesan; postingan, tampilan, suka, komentar, postingan teratas, dan postingan terbaik untuk sosial.",
    "q_zh": "Reports显示什么？",
    "a_zh": "Reports是所有13 channels的分析中心。All选项卡同时显示消息总数和社交总数。选择一个渠道选项卡——WhatsApp、Email、SMS或任何社交平台——仅查看该渠道的分析：消息的支出、回复和ROI；社交的帖子、浏览量、点赞、评论、热门帖子和最佳帖子。",
    "q_ru": "Что показывают Reports?",
    "a_ru": "Reports — это центр аналитики по всем 13 channels. Вкладка All показывает вместе итоги сообщений и итоги соцсетей. Выберите вкладку канала — WhatsApp, Email, SMS или любую соцплатформу — чтобы увидеть аналитику только этого канала: расходы, ответы и ROI для сообщений; посты, просмотры, лайки, комментарии, лучшие посты и лучший пост для соцсетей.",
    "q_de": "Was zeigen die Reports?",
    "a_de": "Reports ist das Analysezentrum für alle 13 channels. Die Registerkarte All zeigt Nachrichten- und Social-Gesamtwerte zusammen. Wählen Sie eine Kanalregisterkarte — WhatsApp, Email, SMS oder eine beliebige soziale Plattform — um nur die Analyse dieses Kanals zu sehen: Ausgaben, Antworten und ROI für Nachrichten; Beiträge, Aufrufe, Likes, Kommentare, Top-Beiträge und bester Beitrag für Social.",
    "q_ja": "Reportsには何が表示されますか？",
    "a_ja": "Reportsはすべての13 channelsの分析の中心です。Allタブにはメッセージ合計とソーシャル合計が一緒に表示されます。チャネルタブ（WhatsApp、Email、SMS、または任意のソーシャルプラットフォーム）を選択すると、そのチャネルのみの分析が表示されます。メッセージは支出、返信、ROI。ソーシャルは投稿、閲覧、いいね、コメント、トップ投稿、ベスト投稿です。"
  },
  {
    "id": "reviews",
    "cat": "Plans & Billing",
    "kw": [
      "review",
      "reviews",
      "rating",
      "stars"
    ],
    "q": "How do reviews work?",
    "a": "Customers can leave a 1 to 5 star review. The business owner approves it in owner settings before it shows publicly on the site.",
    "q_ur": "Reviews کیسے کام کرتے ہیں؟",
    "a_ur": "گاہک 1 سے 5 اسٹار ریویو دے سکتے ہیں۔ مالک owner settings میں منظوری دیتا ہے، پھر وہ سائٹ پر عوامی طور پر دکھتا ہے۔",
    "q_ar": "كيف تعمل التقييمات؟",
    "a_ar": "يمكن للعملاء ترك تقييم من 1 إلى 5 نجوم. يوافق عليه مالك النشاط التجاري في owner settings قبل أن يظهر علناً على الموقع.",
    "q_fa": "نظرات چگونه کار می‌کنند؟",
    "a_fa": "مشتریان می‌توانند نظر 1 تا 5 ستاره بگذارند. مالک کسب‌وکار پیش از نمایش عمومی آن در سایت، در owner settings آن را تأیید می‌کند.",
    "q_hi": "समीक्षाएँ कैसे काम करती हैं?",
    "a_hi": "ग्राहक 1 से 5 स्टार की समीक्षा छोड़ सकते हैं। व्यवसाय का मालिक साइट पर सार्वजनिक रूप से दिखने से पहले owner settings में इसे स्वीकृत करता है।",
    "q_bn": "পর্যালোচনাগুলি কীভাবে কাজ করে?",
    "a_bn": "গ্রাহকরা 1 থেকে 5 তারার পর্যালোচনা দিতে পারেন। ব্যবসার মালিক সাইটে প্রকাশ্যে দেখানোর আগে owner settings-এ এটি অনুমোদন করেন।",
    "q_es": "¿Cómo funcionan las reseñas?",
    "a_es": "Los clientes pueden dejar una reseña de 1 a 5 estrellas. El propietario del negocio la aprueba en owner settings antes de que se muestre públicamente en el sitio.",
    "q_fr": "Comment fonctionnent les avis ?",
    "a_fr": "Les clients peuvent laisser un avis de 1 à 5 étoiles. Le propriétaire de l'entreprise l'approuve dans owner settings avant qu'il ne s'affiche publiquement sur le site.",
    "q_pt": "Como funcionam as avaliações?",
    "a_pt": "Os clientes podem deixar uma avaliação de 1 a 5 estrelas. O proprietário da empresa a aprova no owner settings antes que ela apareça publicamente no site.",
    "q_tr": "İncelemeler nasıl çalışır?",
    "a_tr": "Müşteriler 1 ila 5 yıldızlı inceleme bırakabilir. İşletme sahibi, sitede herkese açık görünmeden önce owner settings'de onaylar.",
    "q_id": "Bagaimana cara kerja ulasan?",
    "a_id": "Pelanggan dapat meninggalkan ulasan 1 hingga 5 bintang. Pemilik bisnis menyetujuinya di owner settings sebelum ditampilkan secara publik di situs.",
    "q_zh": "评价如何工作？",
    "a_zh": "客户可以留下1到5星的评价。企业所有者在owner settings中批准后，评价才会在网站上公开展示。",
    "q_ru": "Как работают отзывы?",
    "a_ru": "Клиенты могут оставить отзыв от 1 до 5 звёзд. Владелец бизнеса одобряет его в owner settings, прежде чем он появится публично на сайте.",
    "q_de": "Wie funktionieren Bewertungen?",
    "a_de": "Kunden können eine Bewertung von 1 bis 5 Sternen hinterlassen. Der Geschäftsinhaber genehmigt sie in owner settings, bevor sie öffentlich auf der Website erscheint.",
    "q_ja": "レビューはどのように機能しますか？",
    "a_ja": "お客様は1〜5つ星のレビューを残すことができます。事業所有者がowner settingsで承認すると、サイトに公開表示されます。"
  },
  {
    "id": "templates",
    "cat": "Campaigns",
    "kw": [
      "template",
      "templates",
      "saved message"
    ],
    "q": "What are templates?",
    "a": "Templates are saved messages for WhatsApp, Email or SMS with variables like {name}, {city}, {phone} and {business}. They live inside the AI Composer page under Saved Templates — create, edit or delete them there, then use them in your campaigns. WhatsApp templates need Meta approval after connection.",
    "q_ur": "Templates کیا ہیں؟",
    "a_ur": "Templates WhatsApp, Email یا SMS کے محفوظ شدہ پیغامات ہیں، {name}، {city}، {phone} اور {business} جیسے variables کے ساتھ۔ یہ AI Composer پیج میں Saved Templates کے نیچے ہیں — وہیں بنائیں، ایڈٹ کریں یا ڈیلیٹ کریں، پھر مہمات میں استعمال کریں۔ WhatsApp ٹیمپلیٹس کو کنکشن کے بعد Meta کی منظوری چاہیے۔",
    "q_ar": "ما هي Templates؟",
    "a_ar": "Templates هي رسائل محفوظة لـ WhatsApp وEmail وSMS مع متغيرات مثل {name} و{city} و{phone} و{business}. توجد داخل صفحة AI Composer ضمن Saved Templates — أنشئها أو عدّلها أو احذفها هناك، ثم استخدمها في حملاتك. تحتاج templates الخاصة بـ WhatsApp إلى موافقة Meta بعد الاتصال.",
    "q_fa": "Templates چیست؟",
    "a_fa": "Templates پیام‌های ذخیره‌شده برای WhatsApp وEmail وSMS با متغیرهایی مثل {name} و{city} و{phone} و{business} هستند. آن‌ها داخل صفحه AI Composer زیر Saved Templates قرار دارند — همان‌جا بسازید، ویرایش یا حذف کنید، سپس در کمپین‌های خود استفاده کنید. Templateهای WhatsApp پس از اتصال به تأیید Meta نیاز دارند.",
    "q_hi": "Templates क्या हैं?",
    "a_hi": "Templates {name}, {city}, {phone} और {business} जैसे वेरिएबल के साथ WhatsApp, Email या SMS के लिए सहेजे गए संदेश हैं। वे AI Composer पेज में Saved Templates के अंतर्गत हैं — वहीं बनाएँ, संपादित करें या हटाएँ, फिर अपने अभियानों में उपयोग करें। WhatsApp template को कनेक्शन के बाद Meta की स्वीकृति चाहिए।",
    "q_bn": "Templates কী?",
    "a_bn": "Templates হল {name}, {city}, {phone} এবং {business}-এর মতো ভেরিয়েবল সহ WhatsApp, Email বা SMS-এর জন্য সংরক্ষিত বার্তা। এগুলি AI Composer পেজে Saved Templates-এর অধীনে রয়েছে — সেখানেই তৈরি, সম্পাদনা বা মুছুন, তারপর আপনার ক্যাম্পেইনে ব্যবহার করুন। WhatsApp template-এর সংযোগের পর Meta-এর অনুমোদন প্রয়োজন।",
    "q_es": "¿Qué son los Templates?",
    "a_es": "Los Templates son mensajes guardados para WhatsApp, Email o SMS con variables como {name}, {city}, {phone} y {business}. Están dentro de la página AI Composer, en Saved Templates — créelos, edítelos o elimínelos allí, y luego úselos en sus campañas. Los templates de WhatsApp necesitan aprobación de Meta después de la conexión.",
    "q_fr": "Que sont les Templates ?",
    "a_fr": "Les Templates sont des messages enregistrés pour WhatsApp, Email ou SMS avec des variables comme {name}, {city}, {phone} et {business}. Ils se trouvent dans la page AI Composer, sous Saved Templates — créez-les, modifiez-les ou supprimez-les là-bas, puis utilisez-les dans vos campagnes. Les templates WhatsApp nécessitent l'approbation de Meta après la connexion.",
    "q_pt": "O que são Templates?",
    "a_pt": "Templates são mensagens salvas para WhatsApp, Email ou SMS com variáveis como {name}, {city}, {phone} e {business}. Eles ficam dentro da página AI Composer, em Saved Templates — crie, edite ou exclua-os lá e depois use-os em suas campanhas. Os templates de WhatsApp precisam da aprovação da Meta após a conexão.",
    "q_tr": "Templates nedir?",
    "a_tr": "Templates, {name}, {city}, {phone} ve {business} gibi değişkenlerle WhatsApp, Email veya SMS için kaydedilmiş mesajlardır. AI Composer sayfasında Saved Templates altında bulunurlar — orada oluşturun, düzenleyin veya silin, ardından kampanyalarınızda kullanın. WhatsApp template'leri bağlantıdan sonra Meta onayı gerektirir.",
    "q_id": "Apa itu Templates?",
    "a_id": "Templates adalah pesan tersimpan untuk WhatsApp, Email, atau SMS dengan variabel seperti {name}, {city}, {phone}, dan {business}. Mereka berada di dalam halaman AI Composer di bawah Saved Templates — buat, edit, atau hapus di sana, lalu gunakan dalam kampanye Anda. Template WhatsApp memerlukan persetujuan Meta setelah koneksi.",
    "q_zh": "什么是Templates？",
    "a_zh": "Templates是为WhatsApp、Email或SMS保存的消息，带有{name}、{city}、{phone}和{business}等变量。它们位于AI Composer页面内的Saved Templates下——在那里创建、编辑或删除，然后在营销活动中使用。WhatsApp template在连接后需要Meta批准。",
    "q_ru": "Что такое Templates?",
    "a_ru": "Templates — это сохранённые сообщения для WhatsApp, Email или SMS с переменными вроде {name}, {city}, {phone} и {business}. Они находятся на странице AI Composer в разделе Saved Templates — создавайте, редактируйте или удаляйте их там, затем используйте в кампаниях. Template для WhatsApp требуют одобрения Meta после подключения.",
    "q_de": "Was sind Templates?",
    "a_de": "Templates sind gespeicherte Nachrichten für WhatsApp, Email oder SMS mit Variablen wie {name}, {city}, {phone} und {business}. Sie befinden sich auf der Seite AI Composer unter Saved Templates — erstellen, bearbeiten oder löschen Sie sie dort und verwenden Sie sie dann in Ihren Kampagnen. WhatsApp-Templates benötigen nach der Verbindung die Genehmigung von Meta.",
    "q_ja": "Templatesとは何ですか？",
    "a_ja": "Templatesは、{name}、{city}、{phone}、{business}などの変数を含む、WhatsApp、Email、SMS用の保存済みメッセージです。AI ComposerページのSaved Templates内にあります。そこで作成、編集、削除してから、キャンペーンで使用してください。WhatsAppのtemplateは接続後にMetaの承認が必要です。"
  },
  {
    "id": "channels",
    "cat": "Campaigns",
    "kw": [
      "channel",
      "channels",
      "whatsapp",
      "email",
      "sms"
    ],
    "q": "What is the Channels page?",
    "a": "Channels is the home of all 13 channels — WhatsApp, Email, SMS and all 10 social platforms — as tabs. Click a tab to see that channel's dashboard: accounts, messages or posts, views, likes, comments and best post. For the full analysis, tap Open Full Report — it takes you to Reports for that channel.",
    "q_ur": "Channels پیج کیا ہے؟",
    "a_ur": "Channels 13 چینلز کا گھر ہے — WhatsApp, Email, SMS اور 10 سوشل پلیٹفارمز — ٹیبز کی صورت میں۔ کسی ٹیب پر کلک کریں تو اس چینل کا ڈیش بورڈ دکھے گا: اکاؤنٹس، پیغامات یا پوسٹس، Views, Likes, Comments اور بہترین پوسٹ۔ مکمل تجزیے کے لیے Open Full Report دبائیں — وہ آپ کو اس چینل کی Reports پر لے جائے گا۔",
    "q_ar": "ما هي صفحة Channels؟",
    "a_ar": "Channels هي موطن جميع 13 channels — WhatsApp وEmail وSMS وجميع منصات التواصل الاجتماعي العشر — كتبويبات. اضغط تبويباً لترى لوحة معلومات تلك القناة: الحسابات، والرسائل أو المنشورات، والمشاهدات، والإعجابات، والتعليقات، وأفضل منشور. للتحليل الكامل، اضغط Open Full Report — سينقلك إلى Reports الخاصة بتلك القناة.",
    "q_fa": "صفحه Channels چیست؟",
    "a_fa": "Channels خانه همه 13 channels است — WhatsApp وEmail وSMS و هر 10 پلتفرم اجتماعی — به‌صورت تب. روی یک تب کلیک کنید تا داشبورد آن کانال را ببینید: حساب‌ها، پیام‌ها یا پست‌ها، بازدیدها، لایک‌ها، کامنت‌ها و بهترین پست. برای تحلیل کامل، روی Open Full Report بزنید — شما را به Reports همان کانال می‌برد.",
    "q_hi": "Channels पेज क्या है?",
    "a_hi": "Channels सभी 13 channels का घर है — WhatsApp, Email, SMS और सभी 10 सोशल प्लेटफ़ॉर्म — टैब के रूप में। किसी टैब पर क्लिक करें तो उस चैनल का डैशबोर्ड देखें: खाते, संदेश या पोस्ट, व्यू, लाइक, कमेंट और सर्वश्रेष्ठ पोस्ट। पूरे विश्लेषण के लिए Open Full Report दबाएँ — यह आपको उस चैनल की Reports पर ले जाएगा।",
    "q_bn": "Channels পেজটি কী?",
    "a_bn": "Channels হল সমস্ত 13 channels-এর আবাস — WhatsApp, Email, SMS এবং 10টি সামাজিক প্ল্যাটফর্ম — ট্যাব হিসাবে। একটি ট্যাবে ক্লিক করুন সেই চ্যানেলের ড্যাশবোর্ড দেখতে: অ্যাকাউন্ট, বার্তা বা পোস্ট, ভিউ, লাইক, মন্তব্য এবং সেরা পোস্ট। সম্পূর্ণ বিশ্লেষণের জন্য Open Full Report চাপুন — এটি আপনাকে সেই চ্যানেলের Reports-এ নিয়ে যাবে।",
    "q_es": "¿Qué es la página Channels?",
    "a_es": "Channels es el hogar de los 13 channels — WhatsApp, Email, SMS y las 10 plataformas sociales — como pestañas. Haga clic en una pestaña para ver el panel de ese canal: cuentas, mensajes o publicaciones, vistas, me gusta, comentarios y mejor publicación. Para el análisis completo, toque Open Full Report — le llevará a los Reports de ese canal.",
    "q_fr": "Qu'est-ce que la page Channels ?",
    "a_fr": "Channels est le centre des 13 channels — WhatsApp, Email, SMS et les 10 plateformes sociales — sous forme d'onglets. Cliquez sur un onglet pour voir le tableau de bord de ce canal : comptes, messages ou publications, vues, mentions J'aime, commentaires et meilleure publication. Pour l'analyse complète, appuyez sur Open Full Report — cela vous mènera aux Reports de ce canal.",
    "q_pt": "O que é a página Channels?",
    "a_pt": "Channels é o lar de todos os 13 channels — WhatsApp, Email, SMS e as 10 plataformas sociais — como abas. Clique em uma aba para ver o painel desse canal: contas, mensagens ou publicações, visualizações, curtidas, comentários e melhor publicação. Para a análise completa, toque em Open Full Report — isso levará você aos Reports desse canal.",
    "q_tr": "Channels sayfası nedir?",
    "a_tr": "Channels, 13 channels kanalının tamamının merkezidir — WhatsApp, Email, SMS ve 10 sosyal platform — sekme olarak. Bir sekmeye tıklayarak o kanalın panosunu görün: hesaplar, mesajlar veya gönderiler, görüntülemeler, beğeniler, yorumlar ve en iyi gönderi. Tam analiz için Open Full Report'a dokunun — sizi o kanalın Reports'una götürür.",
    "q_id": "Apa itu halaman Channels?",
    "a_id": "Channels adalah rumah bagi semua 13 channels — WhatsApp, Email, SMS, dan 10 platform sosial — sebagai tab. Klik tab untuk melihat dasbor saluran itu: akun, pesan atau postingan, tampilan, suka, komentar, dan postingan terbaik. Untuk analisis lengkap, ketuk Open Full Report — itu akan membawa Anda ke Reports saluran itu.",
    "q_zh": "Channels页面是什么？",
    "a_zh": "Channels是所有13 channels的中心——WhatsApp、Email、SMS和10个社交平台——以选项卡形式呈现。点击一个选项卡可查看该渠道的仪表板：账号、消息或帖子、浏览量、点赞、评论和最佳帖子。如需完整分析，请点击Open Full Report——它会带您进入该渠道的Reports。",
    "q_ru": "Что такое страница Channels?",
    "a_ru": "Channels — это дом всех 13 channels — WhatsApp, Email, SMS и 10 социальных платформ — в виде вкладок. Нажмите вкладку, чтобы увидеть панель этого канала: аккаунты, сообщения или посты, просмотры, лайки, комментарии и лучший пост. Для полного анализа нажмите Open Full Report — вы попадёте в Reports этого канала.",
    "q_de": "Was ist die Seite Channels?",
    "a_de": "Channels ist das Zuhause aller 13 channels — WhatsApp, Email, SMS und alle 10 sozialen Plattformen — als Registerkarten. Klicken Sie auf eine Registerkarte, um das Dashboard dieses Kanals zu sehen: Konten, Nachrichten oder Beiträge, Aufrufe, Likes, Kommentare und bester Beitrag. Für die vollständige Analyse tippen Sie auf Open Full Report — Sie gelangen zu den Reports dieses Kanals.",
    "q_ja": "Channelsページとは何ですか？",
    "a_ja": "Channelsはすべての13 channels（WhatsApp、Email、SMS、10のソーシャルプラットフォーム）の中心で、タブ形式です。タブをクリックすると、そのチャネルのダッシュボードが表示されます。アカウント、メッセージまたは投稿、閲覧、いいね、コメント、ベスト投稿です。完全な分析にはOpen Full Reportをタップしてください。そのチャネルのReportsに移動します。"
  },
  {
    "id": "planner",
    "cat": "Planner",
    "kw": [
      "planner",
      "plan",
      "schedule post",
      "calendar",
      "social"
    ],
    "q": "How does the Social Planner work?",
    "a": "Connect your accounts from the platform chips at the top, then create your post in 4 steps: pick accounts, choose a content type (Post, Reel, Story or Video), write your caption (or use AI ideas or voice), choose a photo or video from the Media dropdown and attach a link from the Links dropdown, then set a date. The calendar shows posts and campaigns together — click a date to see or add that day's posts and campaigns. Stories are manual reminders: no platform auto-posts stories, so post them yourself in the app at the scheduled time.",
    "q_ur": "Social Planner کیسے کام کرتا ہے؟",
    "a_ur": "اوپر پلیٹفارم چپس سے اپنے اکاؤنٹس کنیکٹ کریں، پھر 4 مراحل میں پوسٹ بنائیں: اکاؤنٹس منتخب کریں، مواد کی قسم منتخب کریں (پوسٹ، ریل، اسٹوری یا ویڈیو)، کیپشن لکھیں (یا AI ideas یا وائس استعمال کریں)، Media ڈراپ ڈاؤن سے تصویر یا ویڈیو منتخب کریں اور Links ڈراپ ڈاؤن سے لنک شامل کریں، پھر تاریخ مقرر کریں۔ کیلنڈر پوسٹس اور کیمپینز ایک ساتھ دکھاتا ہے؛ کسی تاریخ پر کلک کریں تو اس دن کی پوسٹس اور کیمپینز دیکھیں یا شامل کریں۔ اسٹوریز دستی یاد دہانی ہیں: کوئی پلیٹفارم اسٹوری خود بخود پوسٹ نہیں کرتا، اس لیے مقررہ وقت پر ایپ میں خود پوسٹ کریں۔",
    "q_ar": "كيف يعمل Social Planner؟",
    "a_ar": "اربط حساباتك من شرائح المنصات في الأعلى، ثم أنشئ منشورك في 4 خطوات: اختر الحسابات، اختر نوع المحتوى (منشور أو ريلز أو قصة أو فيديو)، اكتب التعليق (أو استخدم أفكار الذكاء الاصطناعي أو الصوت)، اختر صورة أو فيديو من قائمة Media المنسدلة وأرفق رابطًا من قائمة Links المنسدلة، ثم حدد التاريخ. يعرض التقويم المنشورات والحملات معًا — انقر على تاريخ لرؤية منشورات وحملات ذلك اليوم أو إضافتها. القصص تذكيرات يدوية: لا تنشر أي منصة القصص تلقائيًا، لذا انشرها بنفسك في التطبيق في الوقت المحدد.",
    "q_fa": "Social Planner چگونه کار می‌کند؟",
    "a_fa": "حساب‌های خود را از چیپ‌های پلتفرم در بالا متصل کنید، سپس پست خود را در ۴ مرحله بسازید: حساب‌ها را انتخاب کنید، نوع محتوا را انتخاب کنید (پست، ریلز، استوری یا ویدیو)، کپشن را بنویسید (یا از ایده‌های هوش مصنوعی یا صدا استفاده کنید)، از منوی Media یک عکس یا ویدیو انتخاب کنید و از منوی Links یک پیوند اضافه کنید، سپس تاریخ را تعیین کنید. تقویم پست‌ها و کمپین‌ها را با هم نشان می‌دهد — روی یک تاریخ کلیک کنید تا پست‌ها و کمپین‌های آن روز را ببینید یا اضافه کنید. استوری‌ها یادآوری دستی هستند: هیچ پلتفرمی استوری را خودکار پست نمی‌کند، پس در زمان تعیین‌شده خودتان در برنامه پست کنید.",
    "q_hi": "Social Planner कैसे काम करता है?",
    "a_hi": "ऊपर प्लेटफ़ॉर्म चिप्स से अपने अकाउंट कनेक्ट करें, फिर 4 चरणों में अपनी पोस्ट बनाएँ: अकाउंट चुनें, कंटेंट का प्रकार चुनें (पोस्ट, रील, स्टोरी या वीडियो), कैप्शन लिखें (या AI ideas या वॉइस इस्तेमाल करें), Media ड्रॉपडाउन से फ़ोटो या वीडियो चुनें और Links ड्रॉपडाउन से लिंक जोड़ें, फिर तारीख़ तय करें। कैलेंडर पोस्ट और कैंपेन एक साथ दिखाता है; किसी तारीख़ पर क्लिक करें तो उस दिन की पोस्ट और कैंपेन देखें या जोड़ें। स्टोरीज़ मैनुअल रिमाइंडर हैं: कोई प्लेटफ़ॉर्म स्टोरी ऑटो-पोस्ट नहीं करता, इसलिए तय समय पर ऐप में खुद पोस्ट करें।",
    "q_bn": "Social Planner কীভাবে কাজ করে?",
    "a_bn": "উপরের প্ল্যাটফর্ম চিপস থেকে আপনার অ্যাকাউন্ট সংযুক্ত করুন, তারপর ৪ ধাপে আপনার পোস্ট তৈরি করুন: অ্যাকাউন্ট বেছে নিন, কন্টেন্টের ধরন বেছে নিন (পোস্ট, রিল, স্টোরি বা ভিডিও), ক্যাপশন লিখুন (বা AI ideas বা ভয়েস ব্যবহার করুন), Media ড্রপডাউন থেকে ছবি বা ভিডিও বেছে নিন এবং Links ড্রপডাউন থেকে লিঙ্ক যোগ করুন, তারপর তারিখ নির্ধারণ করুন। ক্যালেন্ডার পোস্ট ও ক্যাম্পেইন একসাথে দেখায়; কোনো তারিখে ক্লিক করলে সেই দিনের পোস্ট ও ক্যাম্পেইন দেখতে বা যোগ করতে পারবেন। স্টোরি ম্যানুয়াল রিমাইন্ডার: কোনো প্ল্যাটফর্ম স্টোরি স্বয়ংক্রিয়ভাবে পোস্ট করে না, তাই নির্ধারিত সময়ে অ্যাপে নিজে পোস্ট করুন।",
    "q_es": "¿Cómo funciona el Social Planner?",
    "a_es": "Conecta tus cuentas desde las fichas de plataforma de arriba y crea tu publicación en 4 pasos: elige las cuentas, elige un tipo de contenido (Publicación, Reel, Historia o Video), escribe el texto (o usa las ideas de IA o la voz), elige una foto o un video del menú Media y adjunta un enlace del menú Links, luego fija la fecha. El calendario muestra publicaciones y campañas juntas; haz clic en una fecha para ver o añadir las publicaciones y campañas de ese día. Las historias son recordatorios manuales: ninguna plataforma publica historias automáticamente, así que publícalas tú mismo en la app a la hora programada.",
    "q_fr": "Comment fonctionne le Social Planner ?",
    "a_fr": "Connectez vos comptes depuis les pastilles de plateforme en haut, puis créez votre publication en 4 étapes : choisissez les comptes, choisissez un type de contenu (Publication, Reel, Story ou Vidéo), rédigez la légende (ou utilisez les idées IA ou la voix), choisissez une photo ou une vidéo dans le menu Media et joignez un lien depuis le menu Links, puis fixez la date. Le calendrier affiche les publications et les campagnes ensemble ; cliquez sur une date pour voir ou ajouter les publications et campagnes de ce jour. Les stories sont des rappels manuels : aucune plateforme ne publie les stories automatiquement, publiez-les vous-même dans l'application à l'heure prévue.",
    "q_pt": "Como funciona o Social Planner?",
    "a_pt": "Conecte suas contas nas fichas de plataforma no topo e crie sua postagem em 4 passos: escolha as contas, escolha um tipo de conteúdo (Post, Reel, Story ou Vídeo), escreva a legenda (ou use as ideias de IA ou a voz), escolha uma foto ou um vídeo no menu Media e anexe um link no menu Links, depois defina a data. O calendário mostra postagens e campanhas juntas; clique numa data para ver ou adicionar as postagens e campanhas desse dia. Stories são lembretes manuais: nenhuma plataforma publica stories automaticamente, então publique você mesmo no app no horário agendado.",
    "q_tr": "Social Planner nasıl çalışır?",
    "a_tr": "Hesaplarınızı üstteki platform çiplerinden bağlayın, ardından gönderinizi 4 adımda oluşturun: hesapları seçin, bir içerik türü seçin (Gönderi, Reels, Hikâye veya Video), açıklamayı yazın (veya yapay zekâ fikirlerini ya da sesi kullanın), Media açılır listesinden bir fotoğraf veya video seçin ve Links açılır listesinden bir bağlantı ekleyin, sonra tarihi belirleyin. Takvim gönderileri ve kampanyaları birlikte gösterir; bir güne tıklayarak o günün gönderilerini ve kampanyalarını görün veya ekleyin. Hikâyeler manuel hatırlatmadır: hiçbir platform hikâyeleri otomatik paylaşmaz, bu yüzden belirlenen saatte uygulamadan kendiniz paylaşın.",
    "q_id": "Bagaimana cara kerja Social Planner?",
    "a_id": "Hubungkan akun Anda dari chip platform di atas, lalu buat postingan dalam 4 langkah: pilih akun, pilih jenis konten (Postingan, Reel, Story, atau Video), tulis caption (atau gunakan ide AI atau suara), pilih foto atau video dari dropdown Media dan lampirkan tautan dari dropdown Links, lalu atur tanggal. Kalender menampilkan postingan dan kampanye bersama; klik tanggal untuk melihat atau menambah postingan dan kampanye hari itu. Story adalah pengingat manual: tidak ada platform yang memposting story otomatis, jadi posting sendiri di aplikasi pada waktu yang dijadwalkan.",
    "q_zh": "Social Planner如何工作？",
    "a_zh": "从顶部的平台芯片连接您的账号，然后按 4 步创建帖子：选择账号、选择内容类型（帖子、短视频、快拍或视频）、编写文案（或使用 AI 创意或语音）、从 Media 下拉菜单选择照片或视频、从 Links 下拉菜单附加链接，然后设定日期。日历同时显示帖子和营销活动；点击某个日期即可查看或添加当天的帖子和活动。快拍是手动提醒：没有任何平台会自动发布快拍，因此请在预定时间在应用中自行发布。",
    "q_ru": "Как работает Social Planner?",
    "a_ru": "Подключите аккаунты с помощью чипов платформ вверху, затем создайте пост за 4 шага: выберите аккаунты, выберите тип контента (Пост, Рилс, История или Видео), напишите подпись (или используйте идеи ИИ либо голос), выберите фото или видео в списке Media и прикрепите ссылку из списка Links, затем задайте дату. Календарь показывает посты и кампании вместе; нажмите на дату, чтобы увидеть посты и кампании этого дня или добавить новые. Истории — это ручные напоминания: ни одна платформа не публикует истории автоматически, поэтому публикуйте их сами в приложении в запланированное время.",
    "q_de": "Wie funktioniert der Social Planner?",
    "a_de": "Verbinde deine Konten über die Plattform-Chips oben und erstelle deinen Beitrag in 4 Schritten: Konten auswählen, Inhaltstyp wählen (Beitrag, Reel, Story oder Video), Bildtext schreiben (oder KI-Ideen oder Sprache nutzen), Foto oder Video aus dem Media-Dropdown wählen und einen Link aus dem Links-Dropdown anhängen, dann das Datum festlegen. Der Kalender zeigt Beiträge und Kampagnen gemeinsam; klicke auf ein Datum, um die Beiträge und Kampagnen dieses Tages zu sehen oder hinzuzufügen. Stories sind manuelle Erinnerungen: Keine Plattform postet Stories automatisch, also poste sie selbst in der App zur geplanten Zeit.",
    "q_ja": "Social Plannerはどのように機能しますか？",
    "a_ja": "上部のプラットフォームチップからアカウントを接続し、4つのステップで投稿を作成します：アカウントを選択し、コンテンツタイプを選択（投稿、リール、ストーリー、動画）し、キャプションを書く（AIアイデアや音声も使えます）、Mediaドロップダウンから写真や動画を選び、Linksドロップダウンからリンクを添付して、日付を設定します。カレンダーには投稿とキャンペーンが一緒に表示されます。日付をクリックすると、その日の投稿とキャンペーンを確認・追加できます。ストーリーは手動リマインダーです。どのプラットフォームもストーリーを自動投稿しないため、予定時刻にアプリで自分で投稿してください。"
  },
  {
    "id": "preview",
    "cat": "Planner",
    "kw": [
      "preview",
      "see post",
      "how looks"
    ],
    "q": "How do I preview a post?",
    "a": "On the Planner page, tap Preview on any post. You will see it like a real social media post — photo, caption, hashtags, Like, Comment and Share — before you approve it.",
    "q_ur": "پوسٹ کا preview کیسے دیکھوں؟",
    "a_ur": "Planner پیج پر کسی بھی پوسٹ پر Preview دبائیں۔ آپ کو وہ اصلی سوشل میڈیا پوسٹ جیسی دکھے گی — تصویر، کیپشن، ہیش ٹیگز، Like, Comment اور Share — منظوری سے پہلے۔",
    "q_ar": "كيف أعاين منشوراً؟",
    "a_ar": "في صفحة Planner، اضغط Preview على أي منشور. ستراه كما يبدو منشوراً حقيقياً على وسائل التواصل الاجتماعي — الصورة والتعليق والوسوم وLike وComment وShare — قبل الموافقة عليه.",
    "q_fa": "چگونه پست را پیش‌نمایش بگیرم؟",
    "a_fa": "در صفحه Planner، روی Preview در هر پست بزنید. آن را مانند یک پست واقعی در شبکه‌های اجتماعی می‌بینید — عکس، کپشن، هشتگ‌ها، Like وComment وShare — پیش از تأیید آن.",
    "q_hi": "मैं पोस्ट का प्रीव्यू कैसे देखूँ?",
    "a_hi": "Planner पेज पर, किसी भी पोस्ट पर Preview दबाएँ। आप इसे असली सोशल मीडिया पोस्ट की तरह देखेंगे — फ़ोटो, कैप्शन, हैशटैग, Like, Comment और Share — स्वीकृत करने से पहले।",
    "q_bn": "আমি কীভাবে একটি পোস্টের প্রিভিউ দেখব?",
    "a_bn": "Planner পেজে, যেকোনো পোস্টে Preview চাপুন। আপনি এটি একটি আসল সামাজিক মিডিয়া পোস্টের মতো দেখতে পাবেন — ছবি, ক্যাপশন, হ্যাশট্যাগ, Like, Comment এবং Share — অনুমোদনের আগে।",
    "q_es": "¿Cómo veo la vista previa de una publicación?",
    "a_es": "En la página Planner, toque Preview en cualquier publicación. La verá como una publicación real de redes sociales — foto, título, hashtags, Like, Comment y Share — antes de aprobarla.",
    "q_fr": "Comment prévisualiser une publication ?",
    "a_fr": "Sur la page Planner, appuyez sur Preview sur n'importe quelle publication. Vous la verrez comme une vraie publication sur les réseaux sociaux — photo, légende, hashtags, Like, Comment et Share — avant de l'approuver.",
    "q_pt": "Como visualizo uma publicação?",
    "a_pt": "Na página Planner, toque em Preview em qualquer publicação. Você a verá como uma publicação real de mídia social — foto, legenda, hashtags, Like, Comment e Share — antes de aprová-la.",
    "q_tr": "Gönderiyi nasıl önizlerim?",
    "a_tr": "Planner sayfasında, herhangi bir gönderide Preview'a dokunun. Onaylamadan önce gerçek bir sosyal medya gönderisi gibi görürsünüz — fotoğraf, başlık, hashtag'ler, Like, Comment ve Share.",
    "q_id": "Bagaimana cara melihat pratinjau postingan?",
    "a_id": "Di halaman Planner, ketuk Preview pada postingan apa pun. Anda akan melihatnya seperti postingan media sosial asli — foto, keterangan, hashtag, Like, Comment, dan Share — sebelum menyetujuinya.",
    "q_zh": "如何预览帖子？",
    "a_zh": "在Planner页面，点击任何帖子上的Preview。您会看到它像真实的社交媒体帖子一样——照片、标题、标签、Like、Comment和Share——在批准之前。",
    "q_ru": "Как посмотреть предпросмотр поста?",
    "a_ru": "На странице Planner нажмите Preview на любом посте. Вы увидите его как настоящий пост в соцсетях — фото, подпись, хэштеги, Like, Comment и Share — до одобрения.",
    "q_de": "Wie zeige ich eine Vorschau eines Beitrags an?",
    "a_de": "Tippen Sie auf der Seite Planner bei einem beliebigen Beitrag auf Preview. Sie sehen ihn wie einen echten Social-Media-Beitrag — Foto, Bildunterschrift, Hashtags, Like, Comment und Share — bevor Sie ihn genehmigen.",
    "q_ja": "投稿をプレビューするにはどうすればよいですか？",
    "a_ja": "Plannerページで、任意の投稿のPreviewをタップしてください。承認する前に、実際のソーシャルメディア投稿のように表示されます。写真、キャプション、ハッシュタグ、Like、Comment、Shareです。"
  },
  {
    "id": "approvals",
    "cat": "Manager & CRM",
    "kw": [
      "approval",
      "approve",
      "pending",
      "reject"
    ],
    "q": "How do approvals work?",
    "a": "Posts made by team members wait in the Approvals page. The business owner taps Approve or Reject. Only approved posts get scheduled.",
    "q_ur": "Approvals کیسے کام کرتے ہیں؟",
    "a_ur": "ٹیم ممبرز کی پوسٹس Approvals پیج پر انتظار کرتی ہیں۔ کاروبار کا مالک Approve یا Reject دباتا ہے۔ صرف منظور شدہ پوسٹس شیڈول ہوتی ہیں۔",
    "q_ar": "كيف تعمل الموافقات؟",
    "a_ar": "المنشورات التي ينشئها أعضاء الفريق تنتظر في صفحة Approvals. يضغط مالك النشاط التجاري Approve أو Reject. فقط المنشورات المعتمدة تُجدول.",
    "q_fa": "تأییدها چگونه کار می‌کنند؟",
    "a_fa": "پست‌هایی که اعضای تیم می‌سازند در صفحه Approvals منتظر می‌مانند. مالک کسب‌وکار روی Approve یا Reject می‌زند. فقط پست‌های تأییدشده زمان‌بندی می‌شوند.",
    "q_hi": "स्वीकृतियाँ कैसे काम करती हैं?",
    "a_hi": "टीम सदस्यों द्वारा बनाई गई पोस्ट Approvals पेज पर प्रतीक्षा करती हैं। व्यवसाय का मालिक Approve या Reject दबाता है। केवल स्वीकृत पोस्ट शेड्यूल होती हैं।",
    "q_bn": "অনুমোদনগুলি কীভাবে কাজ করে?",
    "a_bn": "টিম সদস্যদের তৈরি পোস্টগুলি Approvals পেজে অপেক্ষা করে। ব্যবসার মালিক Approve বা Reject চাপেন। শুধুমাত্র অনুমোদিত পোস্টগুলি সময়সূচী করা হয়।",
    "q_es": "¿Cómo funcionan las aprobaciones?",
    "a_es": "Las publicaciones creadas por miembros del equipo esperan en la página Approvals. El propietario del negocio toca Approve o Reject. Solo las publicaciones aprobadas se programan.",
    "q_fr": "Comment fonctionnent les approbations ?",
    "a_fr": "Les publications créées par les membres de l'équipe attendent sur la page Approvals. Le propriétaire de l'entreprise appuie sur Approve ou Reject. Seules les publications approuvées sont programmées.",
    "q_pt": "Como funcionam as aprovações?",
    "a_pt": "As publicações feitas por membros da equipe aguardam na página Approvals. O proprietário da empresa toca em Approve ou Reject. Somente as publicações aprovadas são agendadas.",
    "q_tr": "Onaylar nasıl çalışır?",
    "a_tr": "Ekip üyelerinin oluşturduğu gönderiler Approvals sayfasında bekler. İşletme sahibi Approve veya Reject'e dokunur. Yalnızca onaylanan gönderiler zamanlanır.",
    "q_id": "Bagaimana cara kerja persetujuan?",
    "a_id": "Postingan yang dibuat anggota tim menunggu di halaman Approvals. Pemilik bisnis mengetuk Approve atau Reject. Hanya postingan yang disetujui yang dijadwalkan.",
    "q_zh": "审批如何工作？",
    "a_zh": "团队成员创建的帖子会在Approvals页面等待。企业所有者点击Approve或Reject。只有获得批准的帖子才会被安排。",
    "q_ru": "Как работают одобрения?",
    "a_ru": "Посты, созданные участниками команды, ждут на странице Approvals. Владелец бизнеса нажимает Approve или Reject. Планируются только одобренные посты.",
    "q_de": "Wie funktionieren Genehmigungen?",
    "a_de": "Beiträge, die von Teammitgliedern erstellt wurden, warten auf der Seite Approvals. Der Geschäftsinhaber tippt auf Approve oder Reject. Nur genehmigte Beiträge werden geplant.",
    "q_ja": "承認はどのように機能しますか？",
    "a_ja": "チームメンバーが作成した投稿はApprovalsページで待機します。事業所有者がApproveまたはRejectをタップします。承認された投稿のみがスケジュールされます。"
  },
  {
    "id": "social_inbox",
    "cat": "Manager & CRM",
    "kw": [
      "social inbox",
      "comments",
      "dm",
      "direct message"
    ],
    "q": "What is the Social Inbox?",
    "a": "The Social Inbox collects comments and DMs from your connected social accounts in one place. You can reply from here once the accounts are connected through the platform APIs.",
    "q_ur": "Social Inbox کیا ہے؟",
    "a_ur": "Social Inbox آپ کے کنیکٹڈ سوشل اکاؤنٹس کے کمنٹس اور DMs ایک جگہ جمع کرتا ہے۔ اکاؤنٹس کنیکٹ ہونے کے بعد آپ یہیں سے جواب دے سکتے ہیں۔",
    "q_ar": "ما هو Social Inbox؟",
    "a_ar": "يجمع Social Inbox التعليقات والرسائل المباشرة من حساباتك الاجتماعية المتصلة في مكان واحد. يمكنك الرد من هنا بمجرد اتصال الحسابات عبر واجهات برمجة المنصات.",
    "q_fa": "Social Inbox چیست؟",
    "a_fa": "Social Inbox کامنت‌ها و پیام‌های مستقیم حساب‌های اجتماعی متصل شما را در یک جا جمع می‌کند. پس از اتصال حساب‌ها از طریق APIهای پلتفرم، می‌توانید از همین‌جا پاسخ دهید.",
    "q_hi": "Social Inbox क्या है?",
    "a_hi": "Social Inbox आपके जुड़े सोशल खातों की टिप्पणियाँ और DM एक जगह इकट्ठा करता है। प्लेटफ़ॉर्म API के माध्यम से खाते जुड़ने के बाद आप यहीं से उत्तर दे सकते हैं।",
    "q_bn": "Social Inbox কী?",
    "a_bn": "Social Inbox আপনার সংযুক্ত সামাজিক অ্যাকাউন্টগুলি থেকে মন্তব্য এবং DM এক জায়গায় সংগ্রহ করে। প্ল্যাটফর্ম API-এর মাধ্যমে অ্যাকাউন্টগুলি সংযুক্ত হলে আপনি এখান থেকে উত্তর দিতে পারেন।",
    "q_es": "¿Qué es el Social Inbox?",
    "a_es": "El Social Inbox reúne los comentarios y DM de sus cuentas sociales conectadas en un solo lugar. Puede responder desde aquí una vez que las cuentas estén conectadas a través de las API de las plataformas.",
    "q_fr": "Qu'est-ce que le Social Inbox ?",
    "a_fr": "Le Social Inbox rassemble les commentaires et DM de vos comptes sociaux connectés en un seul endroit. Vous pouvez répondre depuis ici une fois les comptes connectés via les API des plateformes.",
    "q_pt": "O que é o Social Inbox?",
    "a_pt": "O Social Inbox reúne comentários e DM de suas contas sociais conectadas em um só lugar. Você pode responder daqui quando as contas estiverem conectadas por meio das APIs das plataformas.",
    "q_tr": "Social Inbox nedir?",
    "a_tr": "Social Inbox, bağlı sosyal hesaplarınızdan gelen yorumları ve DM'leri tek bir yerde toplar. Hesaplar platform API'leri aracılığıyla bağlandıktan sonra buradan yanıt verebilirsiniz.",
    "q_id": "Apa itu Social Inbox?",
    "a_id": "Social Inbox mengumpulkan komentar dan DM dari akun sosial terhubung Anda di satu tempat. Anda dapat membalas dari sini setelah akun terhubung melalui API platform.",
    "q_zh": "什么是Social Inbox？",
    "a_zh": "Social Inbox将您已连接社交账号的评论和私信汇集到一处。账号通过平台API连接后，您可以在此回复。",
    "q_ru": "Что такое Social Inbox?",
    "a_ru": "Social Inbox собирает комментарии и личные сообщения из ваших подключённых социальных аккаунтов в одном месте. Вы можете отвечать отсюда после подключения аккаунтов через API платформ.",
    "q_de": "Was ist der Social Inbox?",
    "a_de": "Der Social Inbox sammelt Kommentare und DMs Ihrer verbundenen sozialen Konten an einem Ort. Sie können von hier aus antworten, sobald die Konten über die Plattform-APIs verbunden sind.",
    "q_ja": "Social Inboxとは何ですか？",
    "a_ja": "Social Inboxは、接続したソーシャルアカウントからのコメントとDMを1か所に集めます。プラットフォームAPI経由でアカウントが接続されれば、ここから返信できます。"
  },
  {
    "id": "analytics",
    "cat": "Manager & CRM",
    "kw": [
      "analytics",
      "social analytics",
      "growth",
      "performance"
    ],
    "q": "What is Social Analytics?",
    "a": "Social Analytics now lives inside Reports. Open Reports and pick a social platform tab — Facebook, Instagram, TikTok and the rest — to see its posts, views, likes, comments, top posts and best post. The All tab shows everything together.",
    "q_ur": "Social Analytics کیا ہے؟",
    "a_ur": "Social Analytics اب Reports کے اندر ہے۔ Reports کھولیں اور سوشل پلیٹفارم کا ٹیب منتخب کریں — Facebook, Instagram, TikTok وغیرہ — اس کی پوسٹس، Views, Likes, Comments, بہترین پوسٹس اور بہترین پوسٹ دیکھیں۔ All ٹیب سب کچھ ایک ساتھ دکھاتا ہے۔",
    "q_ar": "ما هو Social Analytics؟",
    "a_ar": "أصبح Social Analytics الآن داخل Reports. افتح Reports واختر تبويب منصة اجتماعية — Facebook وInstagram وTikTok وغيرها — لترى منشوراتها ومشاهداتها وإعجاباتها وتعليقاتها وأفضل منشوراتها وأفضل منشور. يعرض تبويب All كل شيء معاً.",
    "q_fa": "Social Analytics چیست؟",
    "a_fa": "Social Analytics اکنون داخل Reports است. Reports را باز کنید و تب یک پلتفرم اجتماعی را انتخاب کنید — Facebook وInstagram وTikTok و بقیه — تا پست‌ها، بازدیدها، لایک‌ها، کامنت‌ها، پست‌های برتر و بهترین پست آن را ببینید. تب All همه‌چیز را با هم نشان می‌دهد.",
    "q_hi": "Social Analytics क्या है?",
    "a_hi": "Social Analytics अब Reports के अंदर है। Reports खोलें और सोशल प्लेटफ़ॉर्म का टैब चुनें — Facebook, Instagram, TikTok और बाकी — ताकि उसकी पोस्ट, व्यू, लाइक, कमेंट, टॉप पोस्ट और सर्वश्रेष्ठ पोस्ट देखें। All टैब सब कुछ एक साथ दिखाता है।",
    "q_bn": "Social Analytics কী?",
    "a_bn": "Social Analytics এখন Reports-এর ভিতরে রয়েছে। Reports খুলুন এবং একটি সামাজিক প্ল্যাটফর্ম ট্যাব বেছে নিন — Facebook, Instagram, TikTok এবং বাকিগুলি — এর পোস্ট, ভিউ, লাইক, মন্তব্য, শীর্ষ পোস্ট এবং সেরা পোস্ট দেখতে। All ট্যাব সবকিছু একসাথে দেখায়।",
    "q_es": "¿Qué es Social Analytics?",
    "a_es": "Social Analytics ahora está dentro de Reports. Abra Reports y elija una pestaña de plataforma social — Facebook, Instagram, TikTok y las demás — para ver sus publicaciones, vistas, me gusta, comentarios, publicaciones destacadas y mejor publicación. La pestaña All muestra todo junto.",
    "q_fr": "Qu'est-ce que Social Analytics ?",
    "a_fr": "Social Analytics se trouve désormais dans Reports. Ouvrez Reports et choisissez un onglet de plateforme sociale — Facebook, Instagram, TikTok et les autres — pour voir ses publications, vues, mentions J'aime, commentaires, meilleures publications et meilleure publication. L'onglet All montre tout ensemble.",
    "q_pt": "O que é o Social Analytics?",
    "a_pt": "O Social Analytics agora fica dentro de Reports. Abra Reports e escolha uma aba de plataforma social — Facebook, Instagram, TikTok e as demais — para ver suas publicações, visualizações, curtidas, comentários, principais publicações e melhor publicação. A aba All mostra tudo junto.",
    "q_tr": "Social Analytics nedir?",
    "a_tr": "Social Analytics artık Reports'un içindedir. Reports'u açın ve bir sosyal platform sekmesi seçin — Facebook, Instagram, TikTok ve diğerleri — gönderilerini, görüntülemelerini, beğenilerini, yorumlarını, en iyi gönderilerini ve en iyi gönderisini görmek için. All sekmesi her şeyi birlikte gösterir.",
    "q_id": "Apa itu Social Analytics?",
    "a_id": "Social Analytics kini berada di dalam Reports. Buka Reports dan pilih tab platform sosial — Facebook, Instagram, TikTok, dan lainnya — untuk melihat postingannya, tampilan, suka, komentar, postingan teratas, dan postingan terbaik. Tab All menampilkan semuanya bersama-sama.",
    "q_zh": "什么是Social Analytics？",
    "a_zh": "Social Analytics现在位于Reports内。打开Reports并选择一个社交平台选项卡——Facebook、Instagram、TikTok等——查看其帖子、浏览量、点赞、评论、热门帖子和最佳帖子。All选项卡会一起显示所有内容。",
    "q_ru": "Что такое Social Analytics?",
    "a_ru": "Social Analytics теперь находится внутри Reports. Откройте Reports и выберите вкладку соцплатформы — Facebook, Instagram, TikTok и остальные — чтобы увидеть её посты, просмотры, лайки, комментарии, лучшие посты и лучший пост. Вкладка All показывает всё вместе.",
    "q_de": "Was ist Social Analytics?",
    "a_de": "Social Analytics befindet sich jetzt in Reports. Öffnen Sie Reports und wählen Sie eine Registerkarte für eine soziale Plattform — Facebook, Instagram, TikTok und die anderen — um deren Beiträge, Aufrufe, Likes, Kommentare, Top-Beiträge und besten Beitrag zu sehen. Die Registerkarte All zeigt alles zusammen.",
    "q_ja": "Social Analyticsとは何ですか？",
    "a_ja": "Social Analyticsは現在Reports内にあります。Reportsを開き、ソーシャルプラットフォームのタブ（Facebook、Instagram、TikTokなど）を選択すると、その投稿、閲覧、いいね、コメント、トップ投稿、ベスト投稿が表示されます。Allタブにはすべて一緒に表示されます。"
  },
  {
    "id": "crm",
    "cat": "Manager & CRM",
    "kw": [
      "results",
      "post results",
      "views",
      "likes",
      "crm"
    ],
    "q": "How do I see a post's results?",
    "a": "Tap View Results on any post (Planner or Analytics). You will see Views, Likes, Comments, Shares and Reach as numbers and a chart, plus AI tips on what to improve next time.",
    "q_ur": "پوسٹ کے نتائج کیسے دیکھوں؟",
    "a_ur": "کسی بھی پوسٹ پر View Results دبائیں (Planner یا Analytics سے)۔ آپ کو Views, Likes, Comments, Shares اور Reach نمبرز اور چارٹ میں دکھیں گے، ساتھ AI tips کہ اگلی بار کیا بہتر کرنا ہے۔",
    "q_ar": "كيف أرى نتائج منشور؟",
    "a_ar": "اضغط View Results على أي منشور (Planner أو Analytics). سترى Views وLikes وComments وShares وReach كأرقام ورسم بياني، بالإضافة إلى نصائح AI حول ما يجب تحسينه في المرة القادمة.",
    "q_fa": "چگونه نتایج یک پست را ببینم؟",
    "a_fa": "روی View Results در هر پست (Planner یا Analytics) بزنید. Views وLikes وComments وShares وReach را به‌صورت عدد و نمودار می‌بینید، به‌علاوه نکات AI درباره اینکه دفعه بعد چه چیزی را بهبود دهید.",
    "q_hi": "मैं किसी पोस्ट के परिणाम कैसे देखूँ?",
    "a_hi": "किसी भी पोस्ट पर View Results दबाएँ (Planner या Analytics)। आप Views, Likes, Comments, Shares और Reach संख्या और चार्ट के रूप में देखेंगे, साथ ही अगली बार क्या सुधारें इस पर AI सुझाव भी।",
    "q_bn": "আমি কীভাবে একটি পোস্টের ফলাফল দেখব?",
    "a_bn": "যেকোনো পোস্টে View Results চাপুন (Planner বা Analytics)। আপনি Views, Likes, Comments, Shares এবং Reach সংখ্যা এবং চার্ট হিসাবে দেখতে পাবেন, সাথে পরের বার কী উন্নত করবেন সে সম্পর্কে AI টিপস।",
    "q_es": "¿Cómo veo los resultados de una publicación?",
    "a_es": "Toque View Results en cualquier publicación (Planner o Analytics). Verá Views, Likes, Comments, Shares y Reach como números y un gráfico, además de consejos de AI sobre qué mejorar la próxima vez.",
    "q_fr": "Comment voir les résultats d'une publication ?",
    "a_fr": "Appuyez sur View Results sur n'importe quelle publication (Planner ou Analytics). Vous verrez Views, Likes, Comments, Shares et Reach sous forme de chiffres et de graphique, ainsi que des conseils AI sur ce qu'il faut améliorer la prochaine fois.",
    "q_pt": "Como vejo os resultados de uma publicação?",
    "a_pt": "Toque em View Results em qualquer publicação (Planner ou Analytics). Você verá Views, Likes, Comments, Shares e Reach como números e um gráfico, além de dicas de AI sobre o que melhorar da próxima vez.",
    "q_tr": "Bir gönderinin sonuçlarını nasıl görürüm?",
    "a_tr": "Herhangi bir gönderide View Results'a dokunun (Planner veya Analytics). Views, Likes, Comments, Shares ve Reach'i sayı ve grafik olarak görürsünüz; ayrıca bir dahaki sefere neyi iyileştireceğinize dair AI ipuçları alırsınız.",
    "q_id": "Bagaimana cara melihat hasil postingan?",
    "a_id": "Ketuk View Results pada postingan apa pun (Planner atau Analytics). Anda akan melihat Views, Likes, Comments, Shares, dan Reach sebagai angka dan grafik, plus tips AI tentang apa yang harus ditingkatkan lain kali.",
    "q_zh": "如何查看帖子的结果？",
    "a_zh": "点击任何帖子上的View Results（Planner或Analytics）。您将看到Views、Likes、Comments、Shares和Reach的数字和图表，以及关于下次改进的AI提示。",
    "q_ru": "Как посмотреть результаты поста?",
    "a_ru": "Нажмите View Results на любом посте (Planner или Analytics). Вы увидите Views, Likes, Comments, Shares и Reach в виде чисел и графика, а также советы AI о том, что улучшить в следующий раз.",
    "q_de": "Wie sehe ich die Ergebnisse eines Beitrags?",
    "a_de": "Tippen Sie bei einem beliebigen Beitrag auf View Results (Planner oder Analytics). Sie sehen Views, Likes, Comments, Shares und Reach als Zahlen und Diagramm, plus AI-Tipps, was Sie beim nächsten Mal verbessern können.",
    "q_ja": "投稿の結果を確認するにはどうすればよいですか？",
    "a_ja": "任意の投稿でView Resultsをタップしてください（PlannerまたはAnalytics）。Views、Likes、Comments、Shares、Reachが数値とグラフで表示され、次回改善するためのAIのヒントも表示されます。"
  },
  {
    "id": "best_post",
    "cat": "Manager & CRM",
    "kw": [
      "best post",
      "best content",
      "top post"
    ],
    "q": "What is the Best Post feature?",
    "a": "The software finds the best-performing post on each of your accounts and highlights it with a trophy badge, plus an analysis of why it worked — so you can repeat what works.",
    "q_ur": "Best Post فیچر کیا ہے؟",
    "a_ur": "سافٹ ویئر آپ کے ہر اکاؤنٹ کی بہترین پوسٹ ڈھونڈ کر ٹرافی بیج کے ساتھ نمایاں کرتا ہے، اور بتاتا ہے کہ وہ کیوں کامیاب رہی — تاکہ آپ وہی دہرا سکیں۔",
    "q_ar": "ما هي ميزة Best Post؟",
    "a_ar": "يجد البرنامج أفضل منشور أداءً في كل حساب من حساباتك ويبرزه بشارة الكأس، مع تحليل لسبب نجاحه — لتتمكن من تكرار ما ينجح.",
    "q_fa": "ویژگی Best Post چیست؟",
    "a_fa": "نرم‌افزار بهترین پست هر یک از حساب‌های شما را پیدا می‌کند و با نشان جام آن را برجسته می‌کند، به‌علاوه تحلیلی از اینکه چرا موفق بود — تا بتوانید آنچه را که جواب می‌دهد تکرار کنید.",
    "q_hi": "Best Post सुविधा क्या है?",
    "a_hi": "सॉफ़्टवेयर आपके हर खाते की सर्वश्रेष्ठ प्रदर्शन वाली पोस्ट ढूँढता है और उसे ट्रॉफ़ी बैज से हाइलाइट करता है, साथ ही यह विश्लेषण भी कि वह क्यों काम कर गई — ताकि आप जो काम करता है उसे दोहरा सकें।",
    "q_bn": "Best Post বৈশিষ্ট্যটি কী?",
    "a_bn": "সফটওয়্যার আপনার প্রতিটি অ্যাকাউন্টের সেরা পারফরম্যান্স করা পোস্টটি খুঁজে বের করে এবং ট্রফি ব্যাজ দিয়ে হাইলাইট করে, সাথে কেন এটি কাজ করেছে তার বিশ্লেষণ — যাতে আপনি যা কাজ করে তা পুনরাবৃত্তি করতে পারেন।",
    "q_es": "¿Qué es la función Best Post?",
    "a_es": "El software encuentra la publicación con mejor rendimiento en cada una de sus cuentas y la destaca con una insignia de trofeo, además de un análisis de por qué funcionó — para que pueda repetir lo que funciona.",
    "q_fr": "Qu'est-ce que la fonction Best Post ?",
    "a_fr": "Le logiciel trouve la publication la plus performante de chacun de vos comptes et la met en avant avec un badge trophée, ainsi qu'une analyse expliquant pourquoi elle a fonctionné — pour que vous puissiez répéter ce qui marche.",
    "q_pt": "O que é o recurso Best Post?",
    "a_pt": "O software encontra a publicação de melhor desempenho em cada uma de suas contas e a destaca com um selo de troféu, além de uma análise do porquê funcionou — para que você possa repetir o que funciona.",
    "q_tr": "Best Post özelliği nedir?",
    "a_tr": "Yazılım, her hesabınızdaki en iyi performans gösteren gönderiyi bulur ve kupa rozetiyle öne çıkarır; ayrıca neden işe yaradığının analizini verir — böylece işe yarayanı tekrarlayabilirsiniz.",
    "q_id": "Apa itu fitur Best Post?",
    "a_id": "Perangkat lunak menemukan postingan berkinerja terbaik di setiap akun Anda dan menyorotnya dengan lencana trofi, plus analisis mengapa itu berhasil — sehingga Anda dapat mengulangi apa yang berhasil.",
    "q_zh": "Best Post功能是什么？",
    "a_zh": "软件会找出您每个账号上表现最佳的帖子，并用奖杯徽章突出显示，同时分析它为何有效——这样您可以重复有效的做法。",
    "q_ru": "Что такое функция Best Post?",
    "a_ru": "Программа находит самый успешный пост в каждом вашем аккаунте и выделяет его значком трофея, а также даёт анализ, почему он сработал, — чтобы вы могли повторять то, что работает.",
    "q_de": "Was ist die Best-Post-Funktion?",
    "a_de": "Die Software findet den erfolgreichsten Beitrag jedes Ihrer Konten und hebt ihn mit einem Trophäen-Abzeichen hervor, plus einer Analyse, warum er funktioniert hat — damit Sie wiederholen können, was funktioniert.",
    "q_ja": "Best Post機能とは何ですか？",
    "a_ja": "ソフトウェアは各アカウントで最もパフォーマンスの高い投稿を見つけ、トロフィーバッジで強調し、なぜうまくいったのかを分析します。うまくいったことを繰り返すことができます。"
  },
  {
    "id": "media",
    "cat": "Manager & CRM",
    "kw": [
      "media",
      "library",
      "photo",
      "image",
      "video"
    ],
    "q": "What is the Media Library?",
    "a": "The Media Library lives inside the Social Planner. Save your image and video links there once with names and tags, then tap Use in Post to send a media item straight into a post. Bio Links are in the Planner too — add links there and share your public links page anywhere.",
    "q_ur": "Media Library کیا ہے؟",
    "a_ur": "Media Library Social Planner کے اندر ہے۔ اپنی تصاویر اور ویڈیوز کے لنکس وہاں نام اور ٹیگز کے ساتھ ایک بار محفوظ کریں، پھر Use in Post سے میڈیا سیدھا پوسٹ میں بھیجیں۔ Bio Links بھی Planner میں ہیں — وہاں لنکس شامل کریں اور اپنا عوامی لنکس پیج کہیں بھی شیئر کریں۔",
    "q_ar": "ما هي Media Library؟",
    "a_ar": "توجد Media Library داخل Social Planner. احفظ روابط صورك وفيديوهاتك هناك مرة واحدة بأسماء وعلامات، ثم اضغط Use in Post لإرسال عنصر وسائط مباشرة إلى منشور. توجد Bio Links أيضاً في Planner — أضف روابط هناك وشارك صفحة روابطك العامة في أي مكان.",
    "q_fa": "Media Library چیست؟",
    "a_fa": "Media Library داخل Social Planner قرار دارد. لینک‌های عکس و ویدیوی خود را یک بار با نام و برچسب آنجا ذخیره کنید، سپس روی Use in Post بزنید تا یک مورد رسانه‌ای مستقیم به پست برود. Bio Links هم در Planner هستند — آنجا لینک اضافه کنید و صفحه لینک‌های عمومی خود را هرجا به اشتراک بگذارید.",
    "q_hi": "Media Library क्या है?",
    "a_hi": "Media Library Social Planner के अंदर है। अपनी इमेज और वीडियो लिंक वहाँ नाम और टैग के साथ एक बार सहेजें, फिर किसी मीडिया आइटम को सीधे पोस्ट में भेजने के लिए Use in Post दबाएँ। Bio Links भी Planner में हैं — वहाँ लिंक जोड़ें और अपना सार्वजनिक लिंक पेज कहीं भी साझा करें।",
    "q_bn": "Media Library কী?",
    "a_bn": "Media Library Social Planner-এর ভিতরে রয়েছে। আপনার ছবি ও ভিডিও লিংকগুলি সেখানে নাম ও ট্যাগ সহ একবার সংরক্ষণ করুন, তারপর একটি মিডিয়া আইটেম সরাসরি পোস্টে পাঠাতে Use in Post চাপুন। Bio Links-ও Planner-এ রয়েছে — সেখানে লিংক যোগ করুন এবং আপনার সর্বজনীন লিংক পেজ যেকোনো জায়গায় শেয়ার করুন।",
    "q_es": "¿Qué es la Media Library?",
    "a_es": "La Media Library está dentro del Social Planner. Guarde los enlaces de sus imágenes y videos allí una vez con nombres y etiquetas, y luego toque Use in Post para enviar un elemento multimedia directamente a una publicación. Los Bio Links también están en el Planner — añada enlaces allí y comparta su página pública de enlaces en cualquier lugar.",
    "q_fr": "Qu'est-ce que la Media Library ?",
    "a_fr": "La Media Library se trouve dans le Social Planner. Enregistrez-y une fois les liens de vos images et vidéos avec des noms et des étiquettes, puis appuyez sur Use in Post pour envoyer un élément multimédia directement dans une publication. Les Bio Links sont aussi dans le Planner — ajoutez-y des liens et partagez votre page de liens publique partout.",
    "q_pt": "O que é a Media Library?",
    "a_pt": "A Media Library fica dentro do Social Planner. Salve os links de suas imagens e vídeos lá uma vez com nomes e etiquetas e depois toque em Use in Post para enviar um item de mídia diretamente para uma publicação. Os Bio Links também ficam no Planner — adicione links lá e compartilhe sua página pública de links em qualquer lugar.",
    "q_tr": "Media Library nedir?",
    "a_tr": "Media Library, Social Planner'ın içindedir. Görsel ve video bağlantılarınızı adlar ve etiketlerle bir kez oraya kaydedin, ardından bir medya öğesini doğrudan gönderiye göndermek için Use in Post'a dokunun. Bio Links de Planner'dadır — oraya bağlantı ekleyin ve herkese açık bağlantı sayfanızı her yerde paylaşın.",
    "q_id": "Apa itu Media Library?",
    "a_id": "Media Library berada di dalam Social Planner. Simpan tautan gambar dan video Anda di sana sekali dengan nama dan tag, lalu ketuk Use in Post untuk mengirim item media langsung ke postingan. Bio Links juga ada di Planner — tambahkan tautan di sana dan bagikan halaman tautan publik Anda di mana saja.",
    "q_zh": "什么是Media Library？",
    "a_zh": "Media Library位于Social Planner内。将您的图片和视频链接连同名称和标签保存一次，然后点击Use in Post将媒体项目直接发送到帖子中。Bio Links也在Planner中——在那里添加链接，并在任何地方分享您的公开链接页面。",
    "q_ru": "Что такое Media Library?",
    "a_ru": "Media Library находится внутри Social Planner. Сохраните там ссылки на свои изображения и видео один раз с именами и тегами, затем нажмите Use in Post, чтобы отправить медиафайл прямо в пост. Bio Links тоже в Planner — добавляйте там ссылки и делитесь своей публичной страницей ссылок где угодно.",
    "q_de": "Was ist die Media Library?",
    "a_de": "Die Media Library befindet sich im Social Planner. Speichern Sie dort einmal Ihre Bild- und Videolinks mit Namen und Tags und tippen Sie dann auf Use in Post, um ein Medienelement direkt in einen Beitrag zu senden. Bio Links sind ebenfalls im Planner — fügen Sie dort Links hinzu und teilen Sie Ihre öffentliche Linkseite überall.",
    "q_ja": "Media Libraryとは何ですか？",
    "a_ja": "Media LibraryはSocial Planner内にあります。画像や動画のリンクを名前とタグ付きで一度保存し、Use in Postをタップすると、メディアアイテムを直接投稿に送ることができます。Bio LinksもPlannerにあります。リンクを追加し、公開リンクページをどこでも共有してください。"
  },
  {
    "id": "bio",
    "cat": "Manager & CRM",
    "kw": [
      "bio",
      "link",
      "links",
      "bio links"
    ],
    "q": "What are Bio Links?",
    "a": "Bio Links is your public links page. Add links in the Planner under Bio Links and share your public page link anywhere — for example in your Instagram bio.",
    "q_ur": "Bio Links کیا ہیں؟",
    "a_ur": "Bio Links آپ کا عوامی لنکس پیج ہے۔ Planner میں Bio Links کے نیچے لنکس شامل کریں اور اپنا عوامی پیج لنک کہیں بھی شیئر کریں — مثلاً اپنی Instagram bio میں۔",
    "q_ar": "ما هي Bio Links؟",
    "a_ar": "Bio Links هي صفحة الروابط العامة الخاصة بك. أضف الروابط في Planner ضمن Bio Links وشارك رابط صفحتك العامة في أي مكان — مثلاً في سيرتك على Instagram.",
    "q_fa": "Bio Links چیست؟",
    "a_fa": "Bio Links صفحه پیوندهای عمومی شماست. در Planner زیر Bio Links پیوند اضافه کنید و پیوند صفحه عمومی خود را هرجا که می‌خواهید به اشتراک بگذارید — مثلاً در بیوی Instagram.",
    "q_hi": "Bio Links क्या हैं?",
    "a_hi": "Bio Links आपका सार्वजनिक लिंक पेज है। Planner में Bio Links के नीचे लिंक जोड़ें और अपना सार्वजनिक पेज लिंक कहीं भी शेयर करें — जैसे अपनी Instagram bio में।",
    "q_bn": "Bio Links কী?",
    "a_bn": "Bio Links হলো আপনার পাবলিক লিঙ্ক পেজ। Planner-এ Bio Links-এর নিচে লিঙ্ক যোগ করুন এবং আপনার পাবলিক পেজের লিঙ্ক যেকোনো জায়গায় শেয়ার করুন — যেমন আপনার Instagram bio-তে।",
    "q_es": "¿Qué son los Bio Links?",
    "a_es": "Bio Links es tu página pública de enlaces. Añade enlaces en el Planner, en Bio Links, y comparte el enlace de tu página pública donde quieras — por ejemplo, en tu biografía de Instagram.",
    "q_fr": "Que sont les Bio Links ?",
    "a_fr": "Bio Links est votre page publique de liens. Ajoutez des liens dans le Planner, sous Bio Links, et partagez le lien de votre page publique partout — par exemple dans votre bio Instagram.",
    "q_pt": "O que são Bio Links?",
    "a_pt": "Bio Links é a sua página pública de links. Adicione links no Planner, em Bio Links, e compartilhe o link da sua página pública em qualquer lugar — por exemplo, na sua bio do Instagram.",
    "q_tr": "Bio Links nedir?",
    "a_tr": "Bio Links, herkese açık bağlantı sayfanızdır. Planner'da Bio Links altında bağlantı ekleyin ve herkese açık sayfanızın bağlantısını istediğiniz yerde paylaşın — örneğin Instagram biyografinizde.",
    "q_id": "Apa itu Bio Links?",
    "a_id": "Bio Links adalah halaman tautan publik Anda. Tambahkan tautan di Planner pada bagian Bio Links dan bagikan tautan halaman publik Anda di mana saja — misalnya di bio Instagram Anda.",
    "q_zh": "什么是Bio Links？",
    "a_zh": "Bio Links 是您的公开链接页面。在 Planner 的 Bio Links 下添加链接，并随时随地分享您的公开页面链接——例如放在 Instagram 个人简介中。",
    "q_ru": "Что такое Bio Links?",
    "a_ru": "Bio Links — это ваша публичная страница ссылок. Добавляйте ссылки в Planner в разделе Bio Links и делитесь ссылкой на вашу публичную страницу где угодно — например, в био Instagram.",
    "q_de": "Was sind Bio Links?",
    "a_de": "Bio Links ist deine öffentliche Link-Seite. Füge Links im Planner unter Bio Links hinzu und teile den Link zu deiner öffentlichen Seite überall — zum Beispiel in deiner Instagram-Bio.",
    "q_ja": "Bio Linksとは何ですか？",
    "a_ja": "Bio Linksは公開リンクページです。PlannerのBio Linksからリンクを追加し、公開ページのリンクをどこでも共有できます。たとえばInstagramのプロフィール欄などです。"
  },
  {
    "id": "services",
    "cat": "Plans & Billing",
    "kw": [
      "service",
      "services",
      "buy",
      "bundle",
      "plan"
    ],
    "q": "What is the Services page?",
    "a": "Services shows the three bundles (Base $49, Advance $99, Pro $149) and single services you can add — like WhatsApp, AI Chatbot or Social Planner. Add what you need to the cart. Plus free services: data cleaning, 14-day trial, user guide, Support AI + FAQs, partner program and 15 languages — all free.",
    "q_ur": "Services پیج کیا ہے؟",
    "a_ur": "Services تین بنڈلز (Base $49, Advance $99, Pro $149) اور الگ سروسز دکھاتا ہے — جیسے WhatsApp, AI Chatbot یا Social Planner۔ جو چاہیے کارٹ میں شامل کریں۔ اس کے علاوہ مفت سروسز: ڈیٹا کلیننگ، 14 دن کا ٹرائل، یوزر گائیڈ، Support AI + FAQs، پارٹنر پروگرام اور 15 زبانیں — سب مفت۔",
    "q_ar": "ما هي صفحة Services؟",
    "a_ar": "تعرض Services الحزم الثلاث (Base $49 وAdvance $99 وPro $149) والخدمات الفردية التي يمكنك إضافتها — مثل WhatsApp أو AI Chatbot أو Social Planner. أضف ما تحتاجه إلى السلة. بالإضافة إلى خدمات مجانية: تنظيف البيانات، تجربة 14 يومًا، دليل المستخدم، Support AI + FAQs، برنامج الشركاء و15 لغة — كلها مجانية.",
    "q_fa": "صفحه Services چیست؟",
    "a_fa": "Services سه بسته (Base $49 وAdvance $99 وPro $149) و خدمات تکی که می‌توانید اضافه کنید — مثل WhatsApp یا AI Chatbot یا Social Planner — را نشان می‌دهد. آنچه نیاز دارید به سبد اضافه کنید. به‌علاوه خدمات رایگان: پاک‌سازی داده‌ها، آزمایش ۱۴ روزه، راهنمای کاربر، Support AI + FAQs، برنامه شریک و ۱۵ زبان — همه رایگان.",
    "q_hi": "Services पेज क्या है?",
    "a_hi": "Services तीन बंडल (Base $49, Advance $99, Pro $149) और एकल सेवाएँ दिखाता है जिन्हें आप जोड़ सकते हैं — जैसे WhatsApp, AI Chatbot या Social Planner। जो चाहिए उसे कार्ट में जोड़ें। साथ ही मुफ़्त सेवाएँ: डेटा क्लीनिंग, 14-दिन का ट्रायल, यूज़र गाइड, Support AI + FAQs, पार्टनर प्रोग्राम और 15 भाषाएँ — सब मुफ़्त।",
    "q_bn": "Services পেজটি কী?",
    "a_bn": "Services তিনটি বান্ডেল (Base $49, Advance $99, Pro $149) এবং একক পরিষেবা দেখায় যা আপনি যোগ করতে পারেন — যেমন WhatsApp, AI Chatbot বা Social Planner। আপনার যা প্রয়োজন তা কার্টে যোগ করুন। এছাড়াও বিনামূল্যের পরিষেবা: ডেটা ক্লিনিং, 14 দিনের ট্রায়াল, ইউজার গাইড, Support AI + FAQs, পার্টনার প্রোগ্রাম এবং 15টি ভাষা — সবই ফ্রি।",
    "q_es": "¿Qué es la página Services?",
    "a_es": "Services muestra los tres paquetes (Base $49, Advance $99, Pro $149) y servicios individuales que puede añadir — como WhatsApp, AI Chatbot o Social Planner. Añada lo que necesite al carrito. Además, servicios gratuitos: limpieza de datos, prueba de 14 días, guía de usuario, Support AI + FAQs, programa de partners y 15 idiomas — todo gratis.",
    "q_fr": "Qu'est-ce que la page Services ?",
    "a_fr": "Services affiche les trois offres (Base $49, Advance $99, Pro $149) et les services individuels que vous pouvez ajouter — comme WhatsApp, AI Chatbot ou Social Planner. Ajoutez ce dont vous avez besoin au panier. En plus, des services gratuits : nettoyage des données, essai de 14 jours, guide d'utilisation, Support AI + FAQs, programme partenaire et 15 langues — tout est gratuit.",
    "q_pt": "O que é a página Services?",
    "a_pt": "Services mostra os três pacotes (Base $49, Advance $99, Pro $149) e serviços individuais que você pode adicionar — como WhatsApp, AI Chatbot ou Social Planner. Adicione o que precisar ao carrinho. Além disso, serviços gratuitos: limpeza de dados, teste de 14 dias, guia do usuário, Support AI + FAQs, programa de parceiros e 15 idiomas — tudo grátis.",
    "q_tr": "Services sayfası nedir?",
    "a_tr": "Services, üç paketi (Base $49, Advance $99, Pro $149) ve ekleyebileceğiniz tek hizmetleri gösterir — WhatsApp, AI Chatbot veya Social Planner gibi. İhtiyacınız olanı sepete ekleyin. Ayrıca ücretsiz hizmetler: veri temizleme, 14 günlük deneme, kullanıcı kılavuzu, Support AI + FAQs, iş ortağı programı ve 15 dil — hepsi ücretsiz.",
    "q_id": "Apa itu halaman Services?",
    "a_id": "Services menampilkan tiga paket (Base $49, Advance $99, Pro $149) dan layanan tunggal yang dapat Anda tambahkan — seperti WhatsApp, AI Chatbot, atau Social Planner. Tambahkan yang Anda butuhkan ke keranjang. Plus layanan gratis: pembersihan data, uji coba 14 hari, panduan pengguna, Support AI + FAQs, program partner, dan 15 bahasa — semuanya gratis.",
    "q_zh": "Services页面是什么？",
    "a_zh": "Services显示三个套餐（Base $49、Advance $99、Pro $149）以及您可以添加的单项服务——如WhatsApp、AI Chatbot或Social Planner。将所需内容加入购物车。 另外还有免费服务：数据清洗、14天试用、用户指南、Support AI + FAQs、合作伙伴计划和15种语言——全部免费。",
    "q_ru": "Что такое страница Services?",
    "a_ru": "Services показывает три пакета (Base $49, Advance $99, Pro $149) и отдельные услуги, которые можно добавить — например, WhatsApp, AI Chatbot или Social Planner. Добавьте нужное в корзину. Плюс бесплатные услуги: очистка данных, 14-дневная пробная версия, руководство пользователя, Support AI + FAQs, партнёрская программа и 15 языков — всё бесплатно.",
    "q_de": "Was ist die Seite Services?",
    "a_de": "Services zeigt die drei Pakete (Base $49, Advance $99, Pro $149) und Einzeldienste, die Sie hinzufügen können — wie WhatsApp, AI Chatbot oder Social Planner. Fügen Sie hinzu, was Sie brauchen, zum Warenkorb. Dazu kostenlose Dienste: Datenbereinigung, 14-tägige Testversion, Benutzerhandbuch, Support AI + FAQs, Partnerprogramm und 15 Sprachen — alles kostenlos.",
    "q_ja": "Servicesページとは何ですか？",
    "a_ja": "Servicesには3つのパッケージ（Base $49、Advance $99、Pro $149）と、追加できる個別サービス（WhatsApp、AI Chatbot、Social Plannerなど）が表示されます。必要なものをカートに追加してください。 さらに無料サービスもあります：データクリーニング、14日間トライアル、ユーザーガイド、Support AI + FAQs、パートナープログラム、15言語——すべて無料です。"
  },
  {
    "id": "cart",
    "cat": "Plans & Billing",
    "kw": [
      "cart",
      "order",
      "checkout",
      "buy"
    ],
    "q": "How does the Cart work?",
    "a": "The Cart shows your order summary with monthly or yearly billing and a promo coupon box. Place Order creates a pending order. Card payment activates after the payment processor is connected.",
    "q_ur": "Cart کیسے کام کرتا ہے؟",
    "a_ur": "Cart آپ کا آرڈر سمری دکھاتا ہے — ماہانہ یا سالانہ بلنگ اور پرومو کوپن باکس کے ساتھ۔ Place Order سے pending آرڈر بنتا ہے۔ کارڈ ادائیگی payment processor کنیکٹ ہونے کے بعد فعال ہوگی۔",
    "q_ar": "كيف يعمل Cart؟",
    "a_ar": "يعرض Cart ملخص طلبك مع فوترة شهرية أو سنوية ومربع قسيمة ترويجية. إنشاء Place Order ينشئ طلباً معلقاً. يُفعَّل الدفع بالبطاقة بعد اتصال معالج الدفع.",
    "q_fa": "Cart چگونه کار می‌کند؟",
    "a_fa": "Cart خلاصه سفارش شما را با صورتحساب ماهانه یا سالانه و جعبه کد تخفیف نشان می‌دهد. Place Order یک سفارش در انتظار ایجاد می‌کند. پرداخت با کارت پس از اتصال درگاه پرداخت فعال می‌شود.",
    "q_hi": "Cart कैसे काम करता है?",
    "a_hi": "Cart मासिक या वार्षिक बिलिंग और प्रोमो कूपन बॉक्स के साथ आपके ऑर्डर का सारांश दिखाता है। Place Order एक लंबित ऑर्डर बनाता है। भुगतान प्रोसेसर जुड़ने के बाद कार्ड भुगतान सक्रिय होता है।",
    "q_bn": "Cart কীভাবে কাজ করে?",
    "a_bn": "Cart মাসিক বা বার্ষিক বিলিং এবং একটি প্রোমো কুপন বাক্স সহ আপনার অর্ডারের সারাংশ দেখায়। Place Order একটি মুলতুবি অর্ডার তৈরি করে। পেমেন্ট প্রসেসর সংযুক্ত হওয়ার পর কার্ড পেমেন্ট সক্রিয় হয়।",
    "q_es": "¿Cómo funciona el Cart?",
    "a_es": "El Cart muestra el resumen de su pedido con facturación mensual o anual y un cuadro de cupón promocional. Place Order crea un pedido pendiente. El pago con tarjeta se activa después de conectar el procesador de pagos.",
    "q_fr": "Comment fonctionne le Cart ?",
    "a_fr": "Le Cart affiche le récapitulatif de votre commande avec une facturation mensuelle ou annuelle et une case de coupon promotionnel. Place Order crée une commande en attente. Le paiement par carte s'active après la connexion du processeur de paiement.",
    "q_pt": "Como funciona o Cart?",
    "a_pt": "O Cart mostra o resumo do seu pedido com cobrança mensal ou anual e uma caixa de cupom promocional. Place Order cria um pedido pendente. O pagamento com cartão é ativado após a conexão do processador de pagamentos.",
    "q_tr": "Cart nasıl çalışır?",
    "a_tr": "Cart, aylık veya yıllık faturalandırma ve promosyon kupon kutusuyla sipariş özetinizi gösterir. Place Order bekleyen bir sipariş oluşturur. Kart ödemesi, ödeme işlemcisi bağlandıktan sonra etkinleşir.",
    "q_id": "Bagaimana cara kerja Cart?",
    "a_id": "Cart menampilkan ringkasan pesanan Anda dengan penagihan bulanan atau tahunan dan kotak kupon promo. Place Order membuat pesanan tertunda. Pembayaran kartu diaktifkan setelah prosesor pembayaran terhubung.",
    "q_zh": "Cart如何工作？",
    "a_zh": "Cart显示您的订单摘要，包括按月或按年计费以及促销优惠券框。Place Order会创建一个待处理订单。连接支付处理器后，卡片支付功能将被激活。",
    "q_ru": "Как работает Cart?",
    "a_ru": "Cart показывает сводку заказа с ежемесячной или ежегодной оплатой и полем промокода. Place Order создаёт отложенный заказ. Оплата картой активируется после подключения платёжного процессора.",
    "q_de": "Wie funktioniert der Cart?",
    "a_de": "Der Cart zeigt Ihre Bestellübersicht mit monatlicher oder jährlicher Abrechnung und einem Promo-Gutscheinfeld. Place Order erstellt eine ausstehende Bestellung. Die Kartenzahlung wird nach der Verbindung des Zahlungsabwicklers aktiviert.",
    "q_ja": "Cartはどのように機能しますか？",
    "a_ja": "Cartには、月額または年額請求とプロモクーポンボックス付きの注文概要が表示されます。Place Orderで保留中の注文が作成されます。カード決済は、決済プロセッサ接続後に有効になります。"
  },
  {
    "id": "subscription",
    "cat": "Plans & Billing",
    "kw": [
      "plan",
      "plans",
      "subscription",
      "subscribe",
      "base",
      "advance",
      "pro"
    ],
    "q": "What are the plans?",
    "a": "Base $49, Advance $99 and Pro $149 per month, with a yearly discount and a 14-day trial. Higher plans add segmentation, team accounts, AI Campaign Designer and the full AI segment.",
    "q_ur": "Plans کیا ہیں؟",
    "a_ur": "Base $49, Advance $99 اور Pro $149 ماہانہ، سالانہ رعایت اور 14 دن کے ٹرائل کے ساتھ۔ اونچے پلانز میں segmentation, team accounts, AI Campaign Designer اور مکمل AI سیگمنٹ شامل ہیں۔",
    "q_ar": "ما هي الخطط؟",
    "a_ar": "Base $49 وAdvance $99 وPro $149 شهرياً، مع خصم سنوي وتجربة 14-day. تضيف الخطط الأعلى segmentation وحسابات الفريق وAI Campaign Designer والقطاع الكامل للذكاء الاصطناعي.",
    "q_fa": "پلن‌ها چیست؟",
    "a_fa": "Base $49 وAdvance $99 وPro $149 در ماه، با تخفیف سالانه و دوره آزمایشی 14-day. پلن‌های بالاتر segmentation و حساب‌های تیم و AI Campaign Designer و بخش کامل هوش مصنوعی را اضافه می‌کنند.",
    "q_hi": "प्लान क्या हैं?",
    "a_hi": "Base $49, Advance $99 और Pro $149 प्रति माह, वार्षिक छूट और 14-day ट्रायल के साथ। ऊँचे प्लान segmentation, टीम खाते, AI Campaign Designer और पूरा AI सेगमेंट जोड़ते हैं।",
    "q_bn": "প্ল্যানগুলি কী?",
    "a_bn": "Base $49, Advance $99 এবং Pro $149 প্রতি মাসে, বার্ষিক ছাড় এবং 14-day ট্রায়াল সহ। উচ্চতর প্ল্যানগুলি segmentation, টিম অ্যাকাউন্ট, AI Campaign Designer এবং সম্পূর্ণ AI বিভাগ যোগ করে।",
    "q_es": "¿Cuáles son los planes?",
    "a_es": "Base $49, Advance $99 y Pro $149 al mes, con descuento anual y una prueba de 14-day. Los planes superiores añaden segmentation, cuentas de equipo, AI Campaign Designer y el segmento completo de AI.",
    "q_fr": "Quels sont les forfaits ?",
    "a_fr": "Base $49, Advance $99 et Pro $149 par mois, avec une remise annuelle et un essai de 14-day. Les forfaits supérieurs ajoutent la segmentation, les comptes d'équipe, AI Campaign Designer et le segment complet d'AI.",
    "q_pt": "Quais são os planos?",
    "a_pt": "Base $49, Advance $99 e Pro $149 por mês, com desconto anual e um teste de 14-day. Os planos superiores adicionam segmentation, contas de equipe, AI Campaign Designer e o segmento completo de AI.",
    "q_tr": "Planlar nelerdir?",
    "a_tr": "Aylık Base $49, Advance $99 ve Pro $149; yıllık indirim ve 14-day deneme ile. Üst planlar segmentation, ekip hesapları, AI Campaign Designer ve tam AI segmenti ekler.",
    "q_id": "Apa saja paketnya?",
    "a_id": "Base $49, Advance $99, dan Pro $149 per bulan, dengan diskon tahunan dan uji coba 14-day. Paket yang lebih tinggi menambahkan segmentation, akun tim, AI Campaign Designer, dan segmen AI lengkap.",
    "q_zh": "有哪些套餐？",
    "a_zh": "Base $49、Advance $99和Pro $149每月，享有年度折扣和14-day试用。更高套餐增加了segmentation、团队账号、AI Campaign Designer和完整的AI功能。",
    "q_ru": "Какие есть тарифы?",
    "a_ru": "Base $49, Advance $99 и Pro $149 в месяц, со скидкой за год и пробным периодом 14-day. Более высокие тарифы добавляют segmentation, командные аккаунты, AI Campaign Designer и полный AI-сегмент.",
    "q_de": "Was sind die Tarife?",
    "a_de": "Base $49, Advance $99 und Pro $149 pro Monat, mit Jahresrabatt und einer 14-day-Testphase. Höhere Tarife fügen Segmentation, Teamkonten, AI Campaign Designer und das vollständige AI-Segment hinzu.",
    "q_ja": "プランは何ですか？",
    "a_ja": "Base $49、Advance $99、Pro $149（月額）で、年間割引と14-dayトライアルがあります。上位プランにはsegmentation、チームアカウント、AI Campaign Designer、完全なAIセグメントが追加されます。"
  },
  {
    "id": "checkout",
    "cat": "Plans & Billing",
    "kw": [
      "pay",
      "payment",
      "card",
      "checkout"
    ],
    "q": "How do I pay?",
    "a": "Choose a plan, then go to Checkout. During the trial, total due today is $0. Card details are only ever entered on the payment processor's secure page, never on our pages.",
    "q_ur": "ادائیگی کیسے کروں؟",
    "a_ur": "پلان منتخب کریں، پھر Checkout پر جائیں۔ ٹرائل کے دوران آج کی رقم $0 ہے۔ کارڈ کی تفصیلات صرف payment processor کے محفوظ پیج پر درج ہوں گی، ہمارے پیجز پر کبھی نہیں۔",
    "q_ar": "كيف أدفع؟",
    "a_ar": "اختر خطة، ثم انتقل إلى Checkout. خلال التجربة، يكون الإجمالي المستحق اليوم $0. لا تُدخَل تفاصيل البطاقة إلا في الصفحة الآمنة الخاصة بمعالج الدفع، وليس على صفحاتنا أبداً.",
    "q_fa": "چگونه پرداخت کنم؟",
    "a_fa": "یک پلن انتخاب کنید، سپس به Checkout بروید. در طول دوره آزمایشی، مبلغ قابل پرداخت امروز $0 است. جزئیات کارت فقط در صفحه امن درگاه پرداخت وارد می‌شود، هرگز در صفحات ما.",
    "q_hi": "मैं भुगतान कैसे करूँ?",
    "a_hi": "प्लान चुनें, फिर Checkout पर जाएँ। ट्रायल के दौरान आज देय कुल $0 है। कार्ड विवरण केवल भुगतान प्रोसेसर के सुरक्षित पेज पर दर्ज किए जाते हैं, हमारे पेजों पर कभी नहीं।",
    "q_bn": "আমি কীভাবে অর্থ প্রদান করব?",
    "a_bn": "একটি প্ল্যান বেছে নিন, তারপর Checkout-এ যান। ট্রায়াল চলাকালীন আজকের মোট বকেয়া $0। কার্ডের বিবরণ শুধুমাত্র পেমেন্ট প্রসেসরের নিরাপদ পেজে প্রবেশ করানো হয়, আমাদের পেজে কখনও নয়।",
    "q_es": "¿Cómo pago?",
    "a_es": "Elija un plan y luego vaya a Checkout. Durante la prueba, el total a pagar hoy es $0. Los datos de la tarjeta solo se introducen en la página segura del procesador de pagos, nunca en nuestras páginas.",
    "q_fr": "Comment payer ?",
    "a_fr": "Choisissez un forfait, puis allez à Checkout. Pendant l'essai, le total dû aujourd'hui est de $0. Les détails de la carte ne sont saisis que sur la page sécurisée du processeur de paiement, jamais sur nos pages.",
    "q_pt": "Como pago?",
    "a_pt": "Escolha um plano e depois vá para Checkout. Durante o teste, o total devido hoje é $0. Os dados do cartão só são inseridos na página segura do processador de pagamentos, nunca em nossas páginas.",
    "q_tr": "Nasıl öderim?",
    "a_tr": "Bir plan seçin, ardından Checkout'a gidin. Deneme sırasında bugün ödenecek toplam $0'dır. Kart bilgileri yalnızca ödeme işlemcisinin güvenli sayfasında girilir; sayfalarımızda asla girilmez.",
    "q_id": "Bagaimana cara membayar?",
    "a_id": "Pilih paket, lalu buka Checkout. Selama uji coba, total yang harus dibayar hari ini adalah $0. Detail kartu hanya dimasukkan di halaman aman prosesor pembayaran, tidak pernah di halaman kami.",
    "q_zh": "如何付款？",
    "a_zh": "选择一个套餐，然后前往Checkout。试用期间，今天应付总额为$0。卡片详情仅在支付处理器的安全页面上输入，绝不会在我们的页面上输入。",
    "q_ru": "Как оплатить?",
    "a_ru": "Выберите тариф, затем перейдите в Checkout. Во время пробного периода сумма к оплате сегодня — $0. Данные карты вводятся только на защищённой странице платёжного процессора, никогда на наших страницах.",
    "q_de": "Wie bezahle ich?",
    "a_de": "Wählen Sie einen Tarif und gehen Sie dann zu Checkout. Während der Testphase beträgt der heute fällige Gesamtbetrag $0. Kartendaten werden nur auf der sicheren Seite des Zahlungsabwicklers eingegeben, niemals auf unseren Seiten.",
    "q_ja": "支払い方法を教えてください。",
    "a_ja": "プランを選択し、Checkoutに進んでください。トライアル期間中、本日のお支払い合計は$0です。カード情報は決済プロセッサの安全なページでのみ入力され、当社のページでは決して入力されません。"
  },
  {
    "id": "team",
    "cat": "Team",
    "kw": [
      "team",
      "member",
      "invite",
      "seat",
      "staff",
      "role"
    ],
    "q": "How do Team Accounts work?",
    "a": "On the Team page, the owner invites a member by email. The member signs up with that email and joins automatically. Roles are Owner, Manager, Agent and Viewer. Seats included: Base 3, Advance 5, Pro 10.",
    "q_ur": "Team Accounts کیسے کام کرتے ہیں؟",
    "a_ur": "Team پیج پر مالک ای میل سے ممبر کو دعوت دیتا ہے۔ ممبر اسی ای میل سے سائن اپ کر کے خود شامل ہو جاتا ہے۔ Roles: Owner, Manager, Agent اور Viewer۔ سیٹس: Base 3, Advance 5, Pro 10۔",
    "q_ar": "كيف تعمل Team Accounts؟",
    "a_ar": "في صفحة Team، يدعو المالك عضواً عبر البريد الإلكتروني. يسجل العضو بنفس البريد الإلكتروني وينضم تلقائياً. الأدوار هي Owner وManager وAgent وViewer. المقاعد المشمولة: Base 3 وAdvance 5 وPro 10.",
    "q_fa": "Team Accounts چگونه کار می‌کنند؟",
    "a_fa": "در صفحه Team، مالک یک عضو را با ایمیل دعوت می‌کند. عضو با همان ایمیل ثبت‌نام می‌کند و به‌طور خودکار می‌پیوندد. نقش‌ها Owner وManager وAgent وViewer هستند. صندلی‌های شامل: Base 3 وAdvance 5 وPro 10.",
    "q_hi": "Team Accounts कैसे काम करते हैं?",
    "a_hi": "Team पेज पर, मालिक ईमेल से सदस्य को आमंत्रित करता है। सदस्य उसी ईमेल से साइन अप करता है और अपने आप जुड़ जाता है। भूमिकाएँ Owner, Manager, Agent और Viewer हैं। शामिल सीटें: Base 3, Advance 5, Pro 10।",
    "q_bn": "Team Accounts কীভাবে কাজ করে?",
    "a_bn": "Team পেজে, মালিক ইমেইলের মাধ্যমে একজন সদস্যকে আমন্ত্রণ জানান। সদস্য একই ইমেইল দিয়ে সাইন আপ করেন এবং স্বয়ংক্রিয়ভাবে যোগ দেন। ভূমিকাগুলি হল Owner, Manager, Agent এবং Viewer। অন্তর্ভুক্ত আসন: Base 3, Advance 5, Pro 10।",
    "q_es": "¿Cómo funcionan las Team Accounts?",
    "a_es": "En la página Team, el propietario invita a un miembro por correo electrónico. El miembro se registra con ese correo y se une automáticamente. Los roles son Owner, Manager, Agent y Viewer. Asientos incluidos: Base 3, Advance 5, Pro 10.",
    "q_fr": "Comment fonctionnent les Team Accounts ?",
    "a_fr": "Sur la page Team, le propriétaire invite un membre par e-mail. Le membre s'inscrit avec cet e-mail et rejoint automatiquement. Les rôles sont Owner, Manager, Agent et Viewer. Sièges inclus : Base 3, Advance 5, Pro 10.",
    "q_pt": "Como funcionam as Team Accounts?",
    "a_pt": "Na página Team, o proprietário convida um membro por e-mail. O membro se cadastra com esse e-mail e entra automaticamente. Os papéis são Owner, Manager, Agent e Viewer. Assentos incluídos: Base 3, Advance 5, Pro 10.",
    "q_tr": "Team Accounts nasıl çalışır?",
    "a_tr": "Team sayfasında sahip, bir üyeyi e-posta ile davet eder. Üye aynı e-postayla kaydolur ve otomatik olarak katılır. Roller Owner, Manager, Agent ve Viewer'dır. Dahil koltuklar: Base 3, Advance 5, Pro 10.",
    "q_id": "Bagaimana cara kerja Team Accounts?",
    "a_id": "Di halaman Team, pemilik mengundang anggota melalui email. Anggota mendaftar dengan email itu dan bergabung secara otomatis. Perannya adalah Owner, Manager, Agent, dan Viewer. Kursi yang termasuk: Base 3, Advance 5, Pro 10.",
    "q_zh": "Team Accounts如何工作？",
    "a_zh": "在Team页面，所有者通过电子邮件邀请成员。成员使用该邮箱注册并自动加入。角色包括Owner、Manager、Agent和Viewer。包含的席位：Base 3、Advance 5、Pro 10。",
    "q_ru": "Как работают Team Accounts?",
    "a_ru": "На странице Team владелец приглашает участника по e-mail. Участник регистрируется с этим e-mail и присоединяется автоматически. Роли: Owner, Manager, Agent и Viewer. Включённые места: Base 3, Advance 5, Pro 10.",
    "q_de": "Wie funktionieren Team Accounts?",
    "a_de": "Auf der Seite Team lädt der Inhaber ein Mitglied per E-Mail ein. Das Mitglied registriert sich mit dieser E-Mail und tritt automatisch bei. Die Rollen sind Owner, Manager, Agent und Viewer. Enthaltene Sitze: Base 3, Advance 5, Pro 10.",
    "q_ja": "Team Accountsはどのように機能しますか？",
    "a_ja": "Teamページで、所有者がメールでメンバーを招待します。メンバーは同じメールでサインアップし、自動的に参加します。役割はOwner、Manager、Agent、Viewerです。含まれる席数：Base 3、Advance 5、Pro 10。"
  },
  {
    "id": "partner",
    "cat": "Partner",
    "kw": [
      "partner",
      "reseller",
      "referral",
      "commission",
      "earn"
    ],
    "q": "What is the Partner program?",
    "a": "Partners refer businesses and earn commission on their paid sales. Register on the Partner page, share your referral link, and track customers, sales and earnings on your partner dashboard with CSV export.",
    "q_ur": "Partner پروگرام کیا ہے؟",
    "a_ur": "Partners کاروبار ریفر کر کے ان کی ادا شدہ فروخت پر کمیشن کماتے ہیں۔ Partner پیج پر رجسٹر کریں، اپنا ریفرل لنک شیئر کریں، اور اپنے ڈیش بورڈ پر گاہک، فروخت اور آمدنی CSV export کے ساتھ دیکھیں۔",
    "q_ar": "ما هو برنامج Partner؟",
    "a_ar": "يكسب Partners عمولة على المبيعات المدفوعة للأنشطة التجارية التي يحيلونها. سجّل في صفحة Partner، وشارك رابط الإحالة الخاص بك، وتتبع العملاء والمبيعات والأرباح على لوحة تحكم الشريك مع تصدير CSV.",
    "q_fa": "برنامه Partner چیست؟",
    "a_fa": "Partners بابت فروش‌های پرداخت‌شده کسب‌وکارهایی که معرفی می‌کنند کمیسیون می‌گیرند. در صفحه Partner ثبت‌نام کنید، لینک معرفی خود را به اشتراک بگذارید، و مشتریان، فروش‌ها و درآمد را در داشبورد شریک با خروجی CSV دنبال کنید.",
    "q_hi": "Partner प्रोग्राम क्या है?",
    "a_hi": "Partners उनके द्वारा रेफ़र किए गए व्यवसायों की भुगतान की गई बिक्री पर कमीशन कमाते हैं। Partner पेज पर रजिस्टर करें, अपना रेफ़रल लिंक साझा करें, और CSV निर्यात के साथ अपने पार्टनर डैशबोर्ड पर ग्राहक, बिक्री और कमाई ट्रैक करें।",
    "q_bn": "Partner প্রোগ্রামটি কী?",
    "a_bn": "Partners তাদের রেফার করা ব্যবসাগুলির প্রদত্ত বিক্রয়ের উপর কমিশন উপার্জন করেন। Partner পেজে নিবন্ধন করুন, আপনার রেফারেল লিংক শেয়ার করুন, এবং CSV রপ্তানি সহ আপনার পার্টনার ড্যাশবোর্ডে গ্রাহক, বিক্রয় এবং উপার্জন ট্র্যাক করুন।",
    "q_es": "¿Qué es el programa Partner?",
    "a_es": "Los Partners ganan comisión sobre las ventas pagadas de los negocios que refieren. Regístrese en la página Partner, comparta su enlace de referido, y siga clientes, ventas y ganancias en su panel de partner con exportación CSV.",
    "q_fr": "Qu'est-ce que le programme Partner ?",
    "a_fr": "Les Partners gagnent une commission sur les ventes payées des entreprises qu'ils parrainent. Inscrivez-vous sur la page Partner, partagez votre lien de parrainage, et suivez clients, ventes et gains sur votre tableau de bord partenaire avec export CSV.",
    "q_pt": "O que é o programa Partner?",
    "a_pt": "Os Partners ganham comissão sobre as vendas pagas das empresas que indicam. Cadastre-se na página Partner, compartilhe seu link de indicação e acompanhe clientes, vendas e ganhos no seu painel de parceiro com exportação CSV.",
    "q_tr": "Partner programı nedir?",
    "a_tr": "Partner'lar, yönlendirdikleri işletmelerin ödenmiş satışlarından komisyon kazanır. Partner sayfasında kaydolun, yönlendirme bağlantınızı paylaşın ve müşterileri, satışları ve kazançları CSV dışa aktarımıyla partner panelinizde izleyin.",
    "q_id": "Apa itu program Partner?",
    "a_id": "Partner mendapatkan komisi atas penjualan berbayar dari bisnis yang mereka referensikan. Daftar di halaman Partner, bagikan tautan referensi Anda, dan lacak pelanggan, penjualan, dan penghasilan di dasbor partner Anda dengan ekspor CSV.",
    "q_zh": "Partner计划是什么？",
    "a_zh": "Partner可从其推荐企业的已付销售额中赚取佣金。在Partner页面注册，分享您的推荐链接，并在您的合作伙伴仪表板上通过CSV导出跟踪客户、销售额和收益。",
    "q_ru": "Что такое программа Partner?",
    "a_ru": "Partner зарабатывают комиссию с оплаченных продаж бизнесов, которые они привели. Зарегистрируйтесь на странице Partner, поделитесь своей реферальной ссылкой и отслеживайте клиентов, продажи и заработок на панели партнёра с экспортом CSV.",
    "q_de": "Was ist das Partner-Programm?",
    "a_de": "Partner verdienen Provision auf bezahlte Verkäufe von Unternehmen, die sie vermitteln. Registrieren Sie sich auf der Seite Partner, teilen Sie Ihren Empfehlungslink und verfolgen Sie Kunden, Verkäufe und Einnahmen in Ihrem Partner-Dashboard mit CSV-Export.",
    "q_ja": "Partnerプログラムとは何ですか？",
    "a_ja": "Partnerは、紹介した事業の有料売上に対してコミッションを得ます。Partnerページで登録し、紹介リンクを共有して、CSVエクスポート付きのパートナーダッシュボードで顧客、売上、収益を追跡してください。"
  },
  {
    "id": "theme",
    "cat": "Settings",
    "kw": [
      "theme",
      "colour",
      "color",
      "design",
      "look"
    ],
    "q": "Can I change the colours?",
    "a": "Yes. The business owner can change the theme in owner settings: six presets, style options and custom colours for sidebar, buttons, headings and background.",
    "q_ur": "کیا رنگ تبدیل کر سکتا ہوں؟",
    "a_ur": "جی ہاں۔ کاروبار کا مالک owner settings میں تھیم تبدیل کر سکتا ہے: چھ presets, style options اور سائیڈبار، بٹنز، ہیڈنگز اور بیک گراؤنڈ کے کسٹم رنگ۔",
    "q_ar": "هل يمكنني تغيير الألوان؟",
    "a_ar": "نعم. يمكن لمالك النشاط التجاري تغيير السمة في owner settings: ستة إعدادات مسبقة، وخيارات النمط، وألوان مخصصة للشريط الجانبي والأزرار والعناوين والخلفية.",
    "q_fa": "آیا می‌توانم رنگ‌ها را تغییر دهم؟",
    "a_fa": "بله. مالک کسب‌وکار می‌تواند تم را در owner settings تغییر دهد: شش پیش‌تنظیم، گزینه‌های سبک و رنگ‌های سفارشی برای نوار کناری، دکمه‌ها، عناوین و پس‌زمینه.",
    "q_hi": "क्या मैं रंग बदल सकता हूँ?",
    "a_hi": "हाँ। व्यवसाय का मालिक owner settings में थीम बदल सकता है: छह प्रीसेट, शैली विकल्प और साइडबार, बटन, शीर्षक और पृष्ठभूमि के लिए कस्टम रंग।",
    "q_bn": "আমি কি রঙ পরিবর্তন করতে পারি?",
    "a_bn": "হ্যাঁ। ব্যবসার মালিক owner settings-এ থিম পরিবর্তন করতে পারেন: ছয়টি প্রিসেট, শৈলী বিকল্প এবং সাইডবার, বোতাম, শিরোনাম এবং পটভূমির জন্য কাস্টম রঙ।",
    "q_es": "¿Puedo cambiar los colores?",
    "a_es": "Sí. El propietario del negocio puede cambiar el tema en owner settings: seis ajustes preestablecidos, opciones de estilo y colores personalizados para la barra lateral, los botones, los títulos y el fondo.",
    "q_fr": "Puis-je changer les couleurs ?",
    "a_fr": "Oui. Le propriétaire de l'entreprise peut changer le thème dans owner settings : six préréglages, des options de style et des couleurs personnalisées pour la barre latérale, les boutons, les titres et l'arrière-plan.",
    "q_pt": "Posso mudar as cores?",
    "a_pt": "Sim. O proprietário da empresa pode mudar o tema no owner settings: seis predefinições, opções de estilo e cores personalizadas para a barra lateral, os botões, os títulos e o plano de fundo.",
    "q_tr": "Renkleri değiştirebilir miyim?",
    "a_tr": "Evet. İşletme sahibi owner settings'de temayı değiştirebilir: altı hazır ayar, stil seçenekleri ve kenar çubuğu, düğmeler, başlıklar ve arka plan için özel renkler.",
    "q_id": "Bisakah saya mengubah warna?",
    "a_id": "Ya. Pemilik bisnis dapat mengubah tema di owner settings: enam preset, opsi gaya, dan warna kustom untuk sidebar, tombol, judul, dan latar belakang.",
    "q_zh": "我可以更改颜色吗？",
    "a_zh": "可以。企业所有者可以在owner settings中更改主题：六种预设、样式选项以及侧边栏、按钮、标题和背景的自定义颜色。",
    "q_ru": "Можно ли изменить цвета?",
    "a_ru": "Да. Владелец бизнеса может изменить тему в owner settings: шесть предустановок, варианты стиля и свои цвета для боковой панели, кнопок, заголовков и фона.",
    "q_de": "Kann ich die Farben ändern?",
    "a_de": "Ja. Der Geschäftsinhaber kann das Theme in owner settings ändern: sechs Voreinstellungen, Stiloptionen und benutzerdefinierte Farben für Seitenleiste, Schaltflächen, Überschriften und Hintergrund.",
    "q_ja": "色を変更できますか？",
    "a_ja": "はい。事業所有者はowner settingsでテーマを変更できます。6つのプリセット、スタイルオプション、サイドバー、ボタン、見出し、背景のカスタムカラーがあります。"
  },
  {
    "id": "owner-panel",
    "cat": "Settings",
    "kw": [
      "owner panel",
      "owner",
      "settings",
      "control"
    ],
    "q": "What is the owner settings page?",
    "a": "owner settings is owner-only. It has prices editor, promo offers, partner controls, review approval, country and sector analytics and the business list.",
    "q_ur": "owner settings پیج کیا ہے؟",
    "a_ur": "owner settings صرف مالک کے لیے ہے۔ اس میں prices editor, promo offers, partner controls, review approval, ملک اور سیکٹر analytics اور کاروبار کی لسٹ ہے۔",
    "q_ar": "ما هي صفحة owner settings؟",
    "a_ar": "owner settings مخصص للمالك فقط. تحتوي على محرر الأسعار، وعروض promo، وعناصر تحكم Partner، وموافقة التقييمات، وتحليلات البلد والقطاع، وقائمة الأنشطة التجارية.",
    "q_fa": "صفحه owner settings چیست؟",
    "a_fa": "owner settings فقط برای مالک است. ویرایشگر قیمت‌ها، پیشنهادهای promo، کنترل‌های Partner، تأیید نظرات، تحلیل کشور و بخش و فهرست کسب‌وکارها را دارد.",
    "q_hi": "owner settings पेज क्या है?",
    "a_hi": "owner settings केवल मालिक के लिए है। इसमें कीमत संपादक, promo ऑफ़र, Partner नियंत्रण, समीक्षा स्वीकृति, देश और सेक्टर विश्लेषण और व्यवसाय सूची है।",
    "q_bn": "owner settings পেজটি কী?",
    "a_bn": "owner settings শুধুমাত্র মালিকের জন্য। এতে মূল্য সম্পাদক, promo অফার, Partner নিয়ন্ত্রণ, পর্যালোচনা অনুমোদন, দেশ ও খাত বিশ্লেষণ এবং ব্যবসার তালিকা রয়েছে।",
    "q_es": "¿Qué es la página owner settings?",
    "a_es": "owner settings es solo para el propietario. Tiene editor de precios, ofertas promo, controles de Partner, aprobación de reseñas, análisis por país y sector, y la lista de negocios.",
    "q_fr": "Qu'est-ce que la page owner settings ?",
    "a_fr": "owner settings est réservée au propriétaire. Elle contient l'éditeur de prix, les offres promo, les contrôles Partner, l'approbation des avis, les analyses par pays et secteur, et la liste des entreprises.",
    "q_pt": "O que é a página owner settings?",
    "a_pt": "owner settings é apenas para o proprietário. Tem editor de preços, ofertas promo, controles de Partner, aprovação de avaliações, análise por país e setor e a lista de empresas.",
    "q_tr": "owner settings sayfası nedir?",
    "a_tr": "owner settings yalnızca sahibe özeldir. Fiyat düzenleyici, promo teklifleri, Partner kontrolleri, inceleme onayı, ülke ve sektör analitiği ve işletme listesi içerir.",
    "q_id": "Apa itu halaman owner settings?",
    "a_id": "owner settings hanya untuk pemilik. Ia memiliki editor harga, penawaran promo, kontrol Partner, persetujuan ulasan, analisis negara dan sektor, dan daftar bisnis.",
    "q_zh": "owner settings页面是什么？",
    "a_zh": "owner settings仅限所有者使用。包含价格编辑器、promo优惠、Partner控制、评价批准、国家和行业分析以及企业列表。",
    "q_ru": "Что такое страница owner settings?",
    "a_ru": "owner settings — только для владельца. В ней редактор цен, предложения promo, управление Partner, одобрение отзывов, аналитика по странам и отраслям и список бизнесов.",
    "q_de": "Was ist die Seite owner settings?",
    "a_de": "owner settings ist nur für den Inhaber. Sie enthält Preis-Editor, Promo-Angebote, Partner-Steuerung, Bewertungsfreigabe, Länder- und Branchenanalyse sowie die Unternehmensliste.",
    "q_ja": "owner settingsページとは何ですか？",
    "a_ja": "owner settingsは所有者のみが使用できます。価格エディタ、promoオファー、Partner管理、レビュー承認、国と業種の分析、事業リストがあります。"
  },
  {
    "id": "promo",
    "cat": "Plans & Billing",
    "kw": [
      "promo",
      "offer",
      "discount",
      "coupon",
      "code"
    ],
    "q": "How do promo offers work?",
    "a": "The owner sets an offer and coupon code in owner settings. Customers apply the coupon at checkout or in the cart and get the percentage discount.",
    "q_ur": "Promo offers کیسے کام کرتے ہیں؟",
    "a_ur": "مالک owner settings میں آفر اور کوپن کوڈ سیٹ کرتا ہے۔ گاہک checkout یا cart میں کوپن لگا کر فیصد رعایت حاصل کرتے ہیں۔",
    "q_ar": "كيف تعمل عروض promo؟",
    "a_ar": "يحدد المالك عرضاً ورمز قسيمة في owner settings. يطبق العملاء القسيمة عند Checkout أو في Cart ويحصلون على خصم بالنسبة المئوية.",
    "q_fa": "پیشنهادهای promo چگونه کار می‌کنند؟",
    "a_fa": "مالک یک پیشنهاد و کد کوپن در owner settings تعیین می‌کند. مشتریان کوپن را در Checkout یا Cart اعمال می‌کنند و تخفیف درصدی می‌گیرند.",
    "q_hi": "Promo ऑफ़र कैसे काम करते हैं?",
    "a_hi": "मालिक owner settings में ऑफ़र और कूपन कोड सेट करता है। ग्राहक Checkout या Cart पर कूपन लागू करते हैं और प्रतिशत छूट पाते हैं।",
    "q_bn": "Promo অফারগুলি কীভাবে কাজ করে?",
    "a_bn": "মালিক owner settings-এ একটি অফার এবং কুপন কোড সেট করেন। গ্রাহকরা Checkout বা Cart-এ কুপন প্রয়োগ করেন এবং শতাংশ ছাড় পান।",
    "q_es": "¿Cómo funcionan las ofertas promo?",
    "a_es": "El propietario fija una oferta y un código de cupón en owner settings. Los clientes aplican el cupón en Checkout o en el Cart y obtienen el descuento porcentual.",
    "q_fr": "Comment fonctionnent les offres promo ?",
    "a_fr": "Le propriétaire définit une offre et un code promo dans owner settings. Les clients appliquent le coupon à Checkout ou dans le Cart et obtiennent la remise en pourcentage.",
    "q_pt": "Como funcionam as ofertas promo?",
    "a_pt": "O proprietário define uma oferta e um código de cupom no owner settings. Os clientes aplicam o cupom no Checkout ou no Cart e obtêm o desconto percentual.",
    "q_tr": "Promo teklifleri nasıl çalışır?",
    "a_tr": "Sahip, owner settings'de bir teklif ve kupon kodu belirler. Müşteriler kuponu Checkout'ta veya Cart'ta uygular ve yüzde indirim alır.",
    "q_id": "Bagaimana cara kerja penawaran promo?",
    "a_id": "Pemilik menetapkan penawaran dan kode kupon di owner settings. Pelanggan menerapkan kupon di Checkout atau di Cart dan mendapatkan diskon persentase.",
    "q_zh": "Promo优惠如何工作？",
    "a_zh": "所有者在owner settings中设置优惠和优惠券代码。客户在Checkout或Cart中应用优惠券，即可获得百分比折扣。",
    "q_ru": "Как работают предложения promo?",
    "a_ru": "Владелец задаёт предложение и код купона в owner settings. Клиенты применяют купон в Checkout или в Cart и получают скидку в процентах.",
    "q_de": "Wie funktionieren Promo-Angebote?",
    "a_de": "Der Inhaber legt in owner settings ein Angebot und einen Gutscheincode fest. Kunden lösen den Gutschein bei Checkout oder im Cart ein und erhalten den prozentualen Rabatt.",
    "q_ja": "Promoオファーはどのように機能しますか？",
    "a_ja": "所有者がowner settingsでオファーとクーポンコードを設定します。お客様はCheckoutまたはCartでクーポンを適用し、割引率分の割引を受けます。"
  },
  {
    "id": "password_change",
    "cat": "Login & Account",
    "kw": [
      "change password",
      "new password"
    ],
    "q": "How do I change my password?",
    "a": "Use Forgot Password on the login page to get a reset link by email, or use Change Password after signing in.",
    "q_ur": "پاس ورڈ کیسے تبدیل کروں؟",
    "a_ur": "لاگ ان پیج پر Forgot Password سے ای میل پر ری سیٹ لنک حاصل کریں، یا سائن ان کے بعد Change Password استعمال کریں۔",
    "q_ar": "كيف أغيّر كلمة المرور؟",
    "a_ar": "استخدم Forgot Password في صفحة تسجيل الدخول للحصول على رابط إعادة تعيين عبر البريد الإلكتروني، أو استخدم Change Password بعد تسجيل الدخول.",
    "q_fa": "چگونه رمز عبور را تغییر دهم؟",
    "a_fa": "از Forgot Password در صفحه ورود برای دریافت لینک بازنشانی از طریق ایمیل استفاده کنید، یا پس از ورود از Change Password استفاده کنید.",
    "q_hi": "मैं अपना पासवर्ड कैसे बदलूँ?",
    "a_hi": "ईमेल से रीसेट लिंक पाने के लिए login पेज पर Forgot Password का उपयोग करें, या साइन इन के बाद Change Password का उपयोग करें।",
    "q_bn": "আমি কীভাবে আমার পাসওয়ার্ড পরিবর্তন করব?",
    "a_bn": "ইমেইলের মাধ্যমে রিসেট লিংক পেতে লগইন পেজে Forgot Password ব্যবহার করুন, অথবা সাইন ইন করার পর Change Password ব্যবহার করুন।",
    "q_es": "¿Cómo cambio mi contraseña?",
    "a_es": "Use Forgot Password en la página de inicio de sesión para recibir un enlace de restablecimiento por correo electrónico, o use Change Password después de iniciar sesión.",
    "q_fr": "Comment changer mon mot de passe ?",
    "a_fr": "Utilisez Forgot Password sur la page de connexion pour recevoir un lien de réinitialisation par e-mail, ou utilisez Change Password après vous être connecté.",
    "q_pt": "Como altero minha senha?",
    "a_pt": "Use Forgot Password na página de login para receber um link de redefinição por e-mail ou use Change Password após entrar.",
    "q_tr": "Şifremi nasıl değiştiririm?",
    "a_tr": "E-posta ile sıfırlama bağlantısı almak için giriş sayfasında Forgot Password'u kullanın veya giriş yaptıktan sonra Change Password'u kullanın.",
    "q_id": "Bagaimana cara mengubah kata sandi?",
    "a_id": "Gunakan Forgot Password di halaman login untuk mendapatkan tautan reset melalui email, atau gunakan Change Password setelah masuk.",
    "q_zh": "如何更改密码？",
    "a_zh": "使用登录页面上的Forgot Password通过电子邮件获取重置链接，或在登录后使用Change Password。",
    "q_ru": "Как изменить пароль?",
    "a_ru": "Используйте Forgot Password на странице входа, чтобы получить ссылку сброса по e-mail, или используйте Change Password после входа.",
    "q_de": "Wie ändere ich mein Passwort?",
    "a_de": "Verwenden Sie Forgot Password auf der Anmeldeseite, um einen Link zum Zurücksetzen per E-Mail zu erhalten, oder verwenden Sie Change Password nach der Anmeldung.",
    "q_ja": "パスワードを変更するにはどうすればよいですか？",
    "a_ja": "ログインページのForgot Passwordを使用して、メールでリセットリンクを受け取るか、サインイン後にChange Passwordを使用してください。"
  },
  {
    "id": "whatsapp",
    "cat": "Campaigns",
    "kw": [
      "whatsapp",
      "meta",
      "connect whatsapp",
      "sending"
    ],
    "q": "When will WhatsApp sending work?",
    "a": "WhatsApp sending starts after the Meta WhatsApp connection. Each customer connects their own verified business WhatsApp number. Until then, campaigns queue and the inbox, reports and planner are ready.",
    "q_ur": "WhatsApp بھیجنا کب کام کرے گا؟",
    "a_ur": "WhatsApp بھیجنا Meta WhatsApp کنکشن کے بعد شروع ہوگا۔ ہر گاہک اپنا verified business WhatsApp نمبر کنیکٹ کرتا ہے۔ اس وقت تک مہمات قطار میں لگتی ہیں۔",
    "q_ar": "متى سيعمل إرسال WhatsApp؟",
    "a_ar": "يبدأ إرسال WhatsApp بعد اتصال Meta WhatsApp. يربط كل عميل رقم WhatsApp التجاري الموثّق الخاص به. حتى ذلك الحين، تدخل الحملات قائمة الانتظار، ويكون Inbox وReports وPlanner جاهزة.",
    "q_fa": "ارسال WhatsApp کی کار می‌کند؟",
    "a_fa": "ارسال WhatsApp پس از اتصال Meta WhatsApp شروع می‌شود. هر مشتری شماره WhatsApp تجاری تأییدشده خود را متصل می‌کند. تا آن زمان، کمپین‌ها در صف قرار می‌گیرند و Inbox وReports وPlanner آماده هستند.",
    "q_hi": "WhatsApp भेजना कब काम करेगा?",
    "a_hi": "WhatsApp भेजना Meta WhatsApp कनेक्शन के बाद शुरू होता है। हर ग्राहक अपना सत्यापित व्यवसाय WhatsApp नंबर जोड़ता है। तब तक, अभियान कतार में लगते हैं और Inbox, Reports और Planner तैयार हैं।",
    "q_bn": "WhatsApp পাঠানো কখন কাজ করবে?",
    "a_bn": "WhatsApp পাঠানো Meta WhatsApp সংযোগের পর শুরু হয়। প্রতিটি গ্রাহক তাদের নিজস্ব যাচাইকৃত ব্যবসায়িক WhatsApp নম্বর সংযুক্ত করেন। ততক্ষণ পর্যন্ত, ক্যাম্পেইনগুলি সারিতে থাকে এবং Inbox, Reports এবং Planner প্রস্তুত থাকে।",
    "q_es": "¿Cuándo funcionará el envío de WhatsApp?",
    "a_es": "El envío de WhatsApp comienza después de la conexión de Meta WhatsApp. Cada cliente conecta su propio número verificado de WhatsApp Business. Hasta entonces, las campañas entran en cola y el Inbox, los Reports y el Planner están listos.",
    "q_fr": "Quand l'envoi WhatsApp fonctionnera-t-il ?",
    "a_fr": "L'envoi WhatsApp commence après la connexion Meta WhatsApp. Chaque client connecte son propre numéro WhatsApp Business vérifié. En attendant, les campagnes entrent en file d'attente et l'Inbox, les Reports et le Planner sont prêts.",
    "q_pt": "Quando o envio de WhatsApp funcionará?",
    "a_pt": "O envio de WhatsApp começa após a conexão do Meta WhatsApp. Cada cliente conecta seu próprio número verificado de WhatsApp Business. Até lá, as campanhas entram na fila e o Inbox, os Reports e o Planner estão prontos.",
    "q_tr": "WhatsApp gönderimi ne zaman çalışacak?",
    "a_tr": "WhatsApp gönderimi, Meta WhatsApp bağlantısından sonra başlar. Her müşteri kendi doğrulanmış işletme WhatsApp numarasını bağlar. O zamana kadar kampanyalar sıraya girer; Inbox, Reports ve Planner hazırdır.",
    "q_id": "Kapan pengiriman WhatsApp akan berfungsi?",
    "a_id": "Pengiriman WhatsApp dimulai setelah koneksi Meta WhatsApp. Setiap pelanggan menghubungkan nomor bisnis WhatsApp terverifikasi mereka sendiri. Sampai saat itu, kampanye mengantre dan Inbox, Reports, serta Planner sudah siap.",
    "q_zh": "WhatsApp发送何时可用？",
    "a_zh": "WhatsApp发送在连接Meta WhatsApp后开始。每位客户连接自己经过验证的企业WhatsApp号码。在此之前，营销活动会排队，Inbox、Reports和Planner均已就绪。",
    "q_ru": "Когда заработает отправка WhatsApp?",
    "a_ru": "Отправка WhatsApp начнётся после подключения Meta WhatsApp. Каждый клиент подключает свой проверенный бизнес-номер WhatsApp. До этого кампании встают в очередь, а Inbox, Reports и Planner готовы.",
    "q_de": "Wann funktioniert der WhatsApp-Versand?",
    "a_de": "Der WhatsApp-Versand beginnt nach der Meta-WhatsApp-Verbindung. Jeder Kunde verbindet seine eigene verifizierte WhatsApp-Business-Nummer. Bis dahin werden Kampagnen in die Warteschlange gestellt, und Inbox, Reports und Planner sind bereit.",
    "q_ja": "WhatsApp送信はいつ使えるようになりますか？",
    "a_ja": "WhatsApp送信はMeta WhatsApp接続後に開始されます。各お客様は自分の認証済みビジネスWhatsApp番号を接続します。それまではキャンペーンはキューに入り、Inbox、Reports、Plannerは準備できています。"
  },
  {
    "id": "anti_block",
    "cat": "Campaigns",
    "kw": [
      "block",
      "blocked",
      "ban",
      "spam",
      "safe",
      "policy"
    ],
    "q": "How do I avoid getting blocked?",
    "a": "Send only to contacts who opted in. Warm up slowly from low volumes, keep a daily cap below the limits, and watch quality. Never blast thousands of messages in one day.",
    "q_ur": "بلاک ہونے سے کیسے بچوں؟",
    "a_ur": "صرف ان رابطوں کو بھیجیں جنہوں نے اجازت دی ہو۔ کم تعداد سے آہستہ شروع کریں، روزانہ حد سے نیچے رہیں۔ ایک دن میں ہزاروں پیغامات کبھی نہ بھیجیں۔",
    "q_ar": "كيف أتجنب الحظر؟",
    "a_ar": "أرسل فقط إلى جهات الاتصال التي اختارت الاشتراك. ابدأ ببطء من أحجام منخفضة، وحافظ على حد يومي أقل من الحدود، وراقب الجودة. لا ترسل آلاف الرسائل دفعة واحدة في يوم واحد أبداً.",
    "q_fa": "چگونه از مسدود شدن جلوگیری کنم؟",
    "a_fa": "فقط به مخاطبانی پیام بدهید که opt-in کرده‌اند. از حجم کم به‌آرامی شروع کنید، سقف روزانه را زیر حدها نگه دارید و کیفیت را زیر نظر بگیرید. هرگز در یک روز هزاران پیام یکجا نفرستید.",
    "q_hi": "मैं ब्लॉक होने से कैसे बचूँ?",
    "a_hi": "केवल उन संपर्कों को भेजें जिन्होंने opt-in किया है। कम मात्रा से धीरे-धीरे शुरू करें, दैनिक सीमा को सीमा से नीचे रखें, और गुणवत्ता देखें। एक दिन में हज़ारों संदेश एक साथ कभी न भेजें।",
    "q_bn": "আমি কীভাবে ব্লক হওয়া এড়াব?",
    "a_bn": "শুধুমাত্র সেই যোগাযোগগুলিতে পাঠান যারা opt-in করেছেন। কম পরিমাণ থেকে ধীরে ধীরে শুরু করুন, দৈনিক সীমা সীমার নিচে রাখুন, এবং গুণমান দেখুন। একদিনে হাজার হাজার বার্তা একসাথে কখনও পাঠাবেন না।",
    "q_es": "¿Cómo evito que me bloqueen?",
    "a_es": "Envíe solo a contactos que dieron opt-in. Empiece despacio desde volúmenes bajos, mantenga un límite diario por debajo de los límites, y vigile la calidad. Nunca envíe miles de mensajes de una vez en un solo día.",
    "q_fr": "Comment éviter d'être bloqué ?",
    "a_fr": "Envoyez uniquement aux contacts qui ont donné leur opt-in. Commencez lentement avec de faibles volumes, gardez un plafond quotidien sous les limites, et surveillez la qualité. N'envoyez jamais des milliers de messages d'un coup en un seul jour.",
    "q_pt": "Como evito ser bloqueado?",
    "a_pt": "Envie apenas para contatos que deram opt-in. Comece devagar com volumes baixos, mantenha um limite diário abaixo dos limites e observe a qualidade. Nunca envie milhares de mensagens de uma vez em um único dia.",
    "q_tr": "Engellenmekten nasıl kaçınırım?",
    "a_tr": "Yalnızca opt-in veren kişilere gönderin. Düşük hacimlerden yavaşça başlayın, günlük sınırı sınırların altında tutun ve kaliteyi izleyin. Bir günde binlerce mesajı birden asla göndermeyin.",
    "q_id": "Bagaimana cara menghindari pemblokiran?",
    "a_id": "Kirim hanya ke kontak yang memberikan opt-in. Mulailah perlahan dari volume rendah, jaga batas harian di bawah batas, dan pantau kualitas. Jangan pernah mengirim ribuan pesan sekaligus dalam satu hari.",
    "q_zh": "如何避免被封禁？",
    "a_zh": "仅向已选择接收的联系人发送消息。从低量开始缓慢预热，保持每日上限低于限制，并关注质量。切勿在一天内一次性发送数千条消息。",
    "q_ru": "Как избежать блокировки?",
    "a_ru": "Отправляйте только контактам, давшим opt-in. Начинайте медленно с малых объёмов, держите дневной лимит ниже пределов и следите за качеством. Никогда не отправляйте тысячи сообщений разом за один день.",
    "q_de": "Wie vermeide ich eine Sperrung?",
    "a_de": "Senden Sie nur an Kontakte, die opt-in gegeben haben. Beginnen Sie langsam mit geringen Volumen, halten Sie ein Tageslimit unter den Grenzen und beobachten Sie die Qualität. Senden Sie niemals Tausende von Nachrichten auf einmal an einem Tag.",
    "q_ja": "ブロックを避けるにはどうすればよいですか？",
    "a_ja": "opt-inした連絡先にのみ送信してください。少量からゆっくりと開始し、1日の上限を制限以下に保ち、品質を監視してください。1日に何千ものメッセージを一度に送信しないでください。"
  },
  {
    "id": "support",
    "cat": "Getting Started",
    "kw": [
      "help",
      "support",
      "guide",
      "contact",
      "faq"
    ],
    "q": "Where can I get help?",
    "a": "Tap the green chat icon on any page to ask this Support AI bot, open the FAQs page, or read the User Guide page for step-by-step help on every tab.",
    "q_ur": "مدد کہاں سے ملے گی؟",
    "a_ur": "کسی بھی پیج پر سبز چیٹ آئیکن دبائیں اور اس Support AI bot سے پوچھیں، FAQs پیج کھولیں، یا ہر ٹیب کی step-by-step مدد کے لیے User Guide پیج پڑھیں۔",
    "q_ar": "أين يمكنني الحصول على المساعدة؟",
    "a_ar": "اضغط أيقونة الدردشة الخضراء في أي صفحة لسؤال بوت Support AI، أو افتح صفحة FAQs، أو اقرأ صفحة User Guide للحصول على مساعدة خطوة بخطوة لكل تبويب.",
    "q_fa": "از کجا می‌توانم کمک بگیرم؟",
    "a_fa": "روی آیکون چت سبز در هر صفحه بزنید تا از ربات Support AI بپرسید، صفحه FAQs را باز کنید، یا صفحه User Guide را برای راهنمای قدم‌به‌قدم هر تب بخوانید.",
    "q_hi": "मुझे मदद कहाँ मिल सकती है?",
    "a_hi": "इस Support AI बॉट से पूछने के लिए किसी भी पेज पर हरे चैट आइकन को दबाएँ, FAQs पेज खोलें, या हर टैब पर चरण-दर-चरण मदद के लिए User Guide पेज पढ़ें।",
    "q_bn": "আমি কোথায় সাহায্য পেতে পারি?",
    "a_bn": "এই Support AI বটকে জিজ্ঞাসা করতে যেকোনো পেজে সবুজ চ্যাট আইকনটি চাপুন, FAQs পেজ খুলুন, অথবা প্রতিটি ট্যাবে ধাপে ধাপে সাহায্যের জন্য User Guide পেজ পড়ুন।",
    "q_es": "¿Dónde puedo obtener ayuda?",
    "a_es": "Toque el icono verde de chat en cualquier página para preguntar a este bot Support AI, abra la página FAQs, o lea la página User Guide para obtener ayuda paso a paso en cada pestaña.",
    "q_fr": "Où puis-je obtenir de l'aide ?",
    "a_fr": "Appuyez sur l'icône de discussion verte sur n'importe quelle page pour demander à ce bot Support AI, ouvrez la page FAQs, ou lisez la page User Guide pour une aide étape par étape sur chaque onglet.",
    "q_pt": "Onde posso obter ajuda?",
    "a_pt": "Toque no ícone verde de chat em qualquer página para perguntar a este bot Support AI, abra a página FAQs ou leia a página User Guide para obter ajuda passo a passo em cada aba.",
    "q_tr": "Yardımı nereden alabilirim?",
    "a_tr": "Bu Support AI botuna sormak için herhangi bir sayfadaki yeşil sohbet simgesine dokunun, FAQs sayfasını açın veya her sekme için adım adım yardım almak üzere User Guide sayfasını okuyun.",
    "q_id": "Di mana saya bisa mendapatkan bantuan?",
    "a_id": "Ketuk ikon obrolan hijau di halaman mana pun untuk bertanya kepada bot Support AI ini, buka halaman FAQs, atau baca halaman User Guide untuk bantuan langkah demi langkah di setiap tab.",
    "q_zh": "我可以在哪里获得帮助？",
    "a_zh": "点击任何页面上的绿色聊天图标向Support AI机器人提问，打开FAQs页面，或阅读User Guide页面以获取每个选项卡的逐步帮助。",
    "q_ru": "Где можно получить помощь?",
    "a_ru": "Нажмите зелёный значок чата на любой странице, чтобы спросить этого бота Support AI, откройте страницу FAQs или прочитайте страницу User Guide для пошаговой помощи по каждой вкладке.",
    "q_de": "Wo kann ich Hilfe bekommen?",
    "a_de": "Tippen Sie auf einer beliebigen Seite auf das grüne Chat-Symbol, um diesen Support AI-Bot zu fragen, öffnen Sie die Seite FAQs oder lesen Sie die Seite User Guide für Schritt-für-Schritt-Hilfe zu jeder Registerkarte.",
    "q_ja": "どこでヘルプを受けられますか？",
    "a_ja": "任意のページの緑色のチャットアイコンをタップしてこのSupport AIボットに質問するか、FAQsページを開くか、User Guideページを読んで各タブのステップごとのヘルプを確認してください。"
  },
  {
    "id": "logout",
    "cat": "Login & Account",
    "kw": [
      "logout",
      "log out",
      "sign out",
      "exit"
    ],
    "q": "How do I log out?",
    "a": "Tap the Logout button at the bottom of the sidebar. You will return to the main page.",
    "q_ur": "لاگ آؤٹ کیسے کروں؟",
    "a_ur": "سائیڈبار کے نیچے Logout بٹن دبائیں۔ آپ main page پر واپس آ جائیں گے۔",
    "q_ar": "كيف أسجّل الخروج؟",
    "a_ar": "اضغط زر Logout في أسفل الشريط الجانبي. ستعود إلى الصفحة الرئيسية.",
    "q_fa": "چگونه خارج شوم؟",
    "a_fa": "روی دکمه Logout در پایین نوار کناری بزنید. به صفحه اصلی بازمی‌گردید.",
    "q_hi": "मैं लॉग आउट कैसे करूँ?",
    "a_hi": "साइडबार के नीचे Logout बटन दबाएँ। आप मुख्य पेज पर वापस आ जाएँगे।",
    "q_bn": "আমি কীভাবে লগ আউট করব?",
    "a_bn": "সাইডবারের নীচে Logout বোতাম চাপুন। আপনি মূল পেজে ফিরে যাবেন।",
    "q_es": "¿Cómo cierro sesión?",
    "a_es": "Toque el botón Logout en la parte inferior de la barra lateral. Volverá a la página principal.",
    "q_fr": "Comment me déconnecter ?",
    "a_fr": "Appuyez sur le bouton Logout en bas de la barre latérale. Vous reviendrez à la page principale.",
    "q_pt": "Como faço logout?",
    "a_pt": "Toque no botão Logout na parte inferior da barra lateral. Você voltará à página principal.",
    "q_tr": "Nasıl çıkış yaparım?",
    "a_tr": "Kenar çubuğunun altındaki Logout düğmesine dokunun. Ana sayfaya dönersiniz.",
    "q_id": "Bagaimana cara keluar?",
    "a_id": "Ketuk tombol Logout di bagian bawah sidebar. Anda akan kembali ke halaman utama.",
    "q_zh": "如何退出登录？",
    "a_zh": "点击侧边栏底部的Logout按钮。您将返回主页。",
    "q_ru": "Как выйти?",
    "a_ru": "Нажмите кнопку Logout внизу боковой панели. Вы вернётесь на главную страницу.",
    "q_de": "Wie melde ich mich ab?",
    "a_de": "Tippen Sie unten in der Seitenleiste auf die Schaltfläche Logout. Sie kehren zur Hauptseite zurück.",
    "q_ja": "ログアウトするにはどうすればよいですか？",
    "a_ja": "サイドバーの下部にあるLogoutボタンをタップしてください。メインページに戻ります。"
  },
  {
    "id": "contacts_why",
    "cat": "Contacts",
    "kw": [
      "what is contacts",
      "contacts for",
      "why contacts",
      "audience"
    ],
    "q": "What is the Contacts page for?",
    "a": "Contacts is your audience — everyone you can message. Add people one by one or import them from Excel/CSV, clean duplicates and invalid numbers for free, and group them into Segments (by tag or city) so each campaign reaches the right people. Without contacts, no campaign can send.",
    "q_ur": "Contacts پیج کس لیے ہے؟",
    "a_ur": "Contacts آپ کے سامعین ہیں — وہ سب جنہیں آپ پیغام بھیج سکتے ہیں۔ لوگوں کو ایک ایک کر کے شامل کریں یا Excel/CSV سے امپورٹ کریں، ڈپلیکیٹ اور غلط نمبر مفت صاف کریں، اور Segments (ٹیگ یا شہر کے لحاظ سے) بنائیں تاکہ ہر مہم صحیح لوگوں تک پہنچے۔ رابطوں کے بغیر کوئی مہم نہیں بھیجی جا سکتی۔",
    "q_ar": "ما هي صفحة Contacts؟",
    "a_ar": "Contacts هي جمهورك — كل من يمكنك مراسلتهم. أضف الأشخاص واحداً تلو الآخر أو استوردهم من Excel/CSV، ونظّف الأرقام المكررة وغير الصالحة مجاناً، وجمّعهم في Segments (حسب العلامة أو المدينة) ليصل كل حملة إلى الأشخاص المناسبين. بدون جهات اتصال، لا يمكن إرسال أي حملة.",
    "q_fa": "صفحه Contacts چیست؟",
    "a_fa": "Contacts مخاطبان شما هستند — همه کسانی که می‌توانید به آن‌ها پیام بدهید. افراد را یکی‌یکی اضافه کنید یا از Excel/CSV وارد کنید، شماره‌های تکراری و نامعتبر را رایگان پاک کنید، و آن‌ها را در Segments (بر اساس برچسب یا شهر) گروه‌بندی کنید تا هر کمپین به افراد درست برسد. بدون مخاطب، هیچ کمپینی ارسال نمی‌شود.",
    "q_hi": "Contacts पेज किस लिए है?",
    "a_hi": "Contacts आपकी ऑडियंस हैं — हर कोई जिसे आप संदेश भेज सकते हैं। लोगों को एक-एक करके जोड़ें या Excel/CSV से आयात करें, डुप्लिकेट और अमान्य नंबर मुफ़्त में साफ़ करें, और उन्हें Segments (टैग या शहर के अनुसार) में समूहित करें ताकि हर अभियान सही लोगों तक पहुँचे। संपर्कों के बिना कोई अभियान नहीं भेजा जा सकता।",
    "q_bn": "Contacts পেজটি কীসের জন্য?",
    "a_bn": "Contacts হল আপনার দর্শক — প্রত্যেকে যাদের আপনি বার্তা পাঠাতে পারেন। লোকদের একে একে যোগ করুন বা Excel/CSV থেকে আমদানি করুন, ডুপ্লিকেট এবং অবৈধ নম্বর বিনামূল্যে পরিষ্কার করুন, এবং তাদের Segments-এ (ট্যাগ বা শহর অনুযায়ী) গোষ্ঠীবদ্ধ করুন যাতে প্রতিটি ক্যাম্পেইন সঠিক লোকদের কাছে পৌঁছায়। যোগাযোগ ছাড়া কোনো ক্যাম্পেইন পাঠানো যায় না।",
    "q_es": "¿Para qué es la página Contacts?",
    "a_es": "Contacts es su audiencia — todas las personas a las que puede enviar mensajes. Añada personas una por una o impórtelas desde Excel/CSV, limpie los números duplicados e inválidos gratis, y agrúpelas en Segments (por etiqueta o ciudad) para que cada campaña llegue a las personas adecuadas. Sin contactos, ninguna campaña puede enviarse.",
    "q_fr": "À quoi sert la page Contacts ?",
    "a_fr": "Contacts est votre audience — toutes les personnes à qui vous pouvez envoyer des messages. Ajoutez des personnes une par une ou importez-les depuis Excel/CSV, nettoyez gratuitement les numéros en double et invalides, et regroupez-les en Segments (par étiquette ou par ville) pour que chaque campagne atteigne les bonnes personnes. Sans contacts, aucune campagne ne peut être envoyée.",
    "q_pt": "Para que serve a página Contacts?",
    "a_pt": "Contacts é sua audiência — todas as pessoas para quem você pode enviar mensagens. Adicione pessoas uma por uma ou importe-as de Excel/CSV, limpe números duplicados e inválidos gratuitamente e agrupe-as em Segments (por etiqueta ou cidade) para que cada campanha alcance as pessoas certas. Sem contatos, nenhuma campanha pode ser enviada.",
    "q_tr": "Contacts sayfası ne içindir?",
    "a_tr": "Contacts hedef kitlenizdir — mesaj gönderebileceğiniz herkes. Kişileri tek tek ekleyin veya Excel/CSV'den içe aktarın, yinelenen ve geçersiz numaraları ücretsiz temizleyin ve her kampanyanın doğru kişilere ulaşması için onları Segments (etiket veya şehre göre) halinde gruplandırın. Kişi olmadan kampanya gönderilemez.",
    "q_id": "Untuk apa halaman Contacts?",
    "a_id": "Contacts adalah audiens Anda — semua orang yang dapat Anda kirimi pesan. Tambahkan orang satu per satu atau impor dari Excel/CSV, bersihkan nomor duplikat dan tidak valid secara gratis, dan kelompokkan mereka ke dalam Segments (berdasarkan tag atau kota) sehingga setiap kampanye menjangkau orang yang tepat. Tanpa kontak, tidak ada kampanye yang dapat dikirim.",
    "q_zh": "Contacts页面是做什么用的？",
    "a_zh": "Contacts是您的受众——所有您可以发送消息的人。逐个添加人员或从Excel/CSV导入，免费清理重复和无效号码，并将他们分组到Segments（按标签或城市），以便每个营销活动触达正确的人。没有联系人，就无法发送任何营销活动。",
    "q_ru": "Для чего нужна страница Contacts?",
    "a_ru": "Contacts — это ваша аудитория: все, кому вы можете писать. Добавляйте людей по одному или импортируйте из Excel/CSV, бесплатно очищайте повторяющиеся и недействительные номера и группируйте их в Segments (по тегу или городу), чтобы каждая кампания доходила до нужных людей. Без контактов ни одна кампания не отправится.",
    "q_de": "Wozu dient die Seite Contacts?",
    "a_de": "Contacts ist Ihre Zielgruppe — alle Personen, denen Sie Nachrichten senden können. Fügen Sie Personen einzeln hinzu oder importieren Sie sie aus Excel/CSV, bereinigen Sie doppelte und ungültige Nummern kostenlos und gruppieren Sie sie in Segments (nach Tag oder Stadt), damit jede Kampagne die richtigen Personen erreicht. Ohne Kontakte kann keine Kampagne gesendet werden.",
    "q_ja": "Contactsページは何のためですか？",
    "a_ja": "Contactsはあなたのオーディエンスです。メッセージを送信できるすべての人です。1人ずつ追加するか、Excel/CSVからインポートし、重複番号と無効な番号を無料でクリーニングし、Segments（タグまたは都市別）にグループ化することで、各キャンペーンが適切な人々に届きます。連絡先がなければ、キャンペーンを送信できません。"
  },
  {
    "id": "one_roof",
    "cat": "Planner",
    "kw": [
      "one roof",
      "one-roof",
      "mechanism",
      "growth",
      "reply rules",
      "unified",
      "calendar",
      "ek chhat"
    ],
    "q": "What is the one-roof mechanism?",
    "q_ur": "ون روف میکانزم کیا ہے؟",
    "q_ar": "ما هي آلية السقف الواحد؟",
    "q_fa": "مکانیزم یک سقف چیست؟",
    "q_hi": "वन-रूफ मैकेनिज़्म क्या है?",
    "q_bn": "ওয়ান-রুফ মেকানিজম কী?",
    "q_es": "¿Qué es el mecanismo de un solo techo?",
    "q_fr": "Qu'est-ce que le mécanisme tout-en-un ?",
    "q_pt": "O que é o mecanismo tudo-em-um?",
    "q_tr": "Tek çatı mekanizması nedir?",
    "q_id": "Apa itu mekanisme satu atap?",
    "q_zh": "什么是一站式机制？",
    "q_ru": "Что такое механизм «всё под одной крышей»?",
    "q_de": "Was ist der One-Roof-Mechanismus?",
    "q_ja": "ワンルーフ・メカニズムとは何ですか？",
    "a": "One roof means everything in one place: one calendar shows your campaigns and social posts together, Growth in Reports compares the last 7 days with the previous 7 days for every channel, and Reply Rules in the Social Inbox suggest a reply when a customer message contains your keyword. Stories are the one exception: no platform API auto-posts stories, so a story is a manual reminder — you post it yourself in the app at the scheduled time.",
    "a_ur": "ون روف کا مطلب ہے سب کچھ ایک جگہ: ایک کیلنڈر آپ کی کیمپینز اور سوشل پوسٹس ایک ساتھ دکھاتا ہے، Reports میں Growth ہر چینل کے لیے پچھلے 7 دن کا موازنہ اس سے پچھلے 7 دن سے کرتا ہے، اور Social Inbox میں Reply Rules اس وقت جواب تجویز کرتے ہیں جب کسٹمر کے پیغام میں آپ کا کلیدی لفظ ہو۔ اسٹوریز واحد استثنا ہیں: کوئی پلیٹفارم API اسٹوری خود بخود پوسٹ نہیں کرتا، اس لیے اسٹوری دستی یاد دہانی ہے — آپ اسے مقررہ وقت پر ایپ میں خود پوسٹ کریں۔",
    "a_ar": "السقف الواحد يعني كل شيء في مكان واحد: تقويم واحد يعرض حملاتك ومنشوراتك الاجتماعية معًا، ويقارن النمو في التقارير الأيام السبعة الأخيرة بالأيام السبعة السابقة لكل قناة، وتقترح قواعد الرد في البريد الاجتماعي ردًا عندما تحتوي رسالة العميل على كلمتك المفتاحية. القصص هي الاستثناء الوحيد: لا توجد واجهة برمجية تنشر القصص تلقائيًا، لذا فالقصة تذكير يدوي — تنشرها بنفسك في التطبيق في الوقت المحدد.",
    "a_fa": "یک سقف یعنی همه‌چیز در یک جا: یک تقویم کمپین‌ها و پست‌های اجتماعی شما را با هم نشان می‌دهد، رشد در گزارش‌ها ۷ روز گذشته را با ۷ روز قبل از آن برای هر کانال مقایسه می‌کند، و قوانین پاسخ در اینباکس اجتماعی وقتی پیام مشتری حاوی کلیدواژه شماست پاسخی پیشنهاد می‌دهند. استوری‌ها تنها استثنا هستند: هیچ API پلتفرمی استوری را خودکار پست نمی‌کند، پس استوری یک یادآوری دستی است — شما خودتان در زمان تعیین‌شده در برنامه پست می‌کنید.",
    "a_hi": "वन रूफ का मतलब है सब कुछ एक जगह: एक कैलेंडर आपके कैंपेन और सोशल पोस्ट एक साथ दिखाता है, Reports में Growth हर चैनल के लिए पिछले 7 दिनों की तुलना उससे पिछले 7 दिनों से करता है, और Social Inbox में Reply Rules तब जवाब सुझाते हैं जब ग्राहक के मैसेज में आपका कीवर्ड हो। स्टोरीज़ एकमात्र अपवाद हैं: कोई प्लेटफ़ॉर्म API स्टोरी ऑटो-पोस्ट नहीं करता, इसलिए स्टोरी एक मैनुअल रिमाइंडर है — आप उसे तय समय पर ऐप में खुद पोस्ट करें।",
    "a_bn": "ওয়ান রুফ মানে সবকিছু এক জায়গায়: একটি ক্যালেন্ডার আপনার ক্যাম্পেইন ও সোশ্যাল পোস্ট একসাথে দেখায়, Reports-এ Growth প্রতিটি চ্যানেলের জন্য শেষ ৭ দিনের সাথে তার আগের ৭ দিনের তুলনা করে, এবং Social Inbox-এ Reply Rules তখন উত্তর প্রস্তাব করে যখন গ্রাহকের বার্তায় আপনার কীওয়ার্ড থাকে। স্টোরি একমাত্র ব্যতিক্রম: কোনো প্ল্যাটফর্ম API স্টোরি স্বয়ংক্রিয়ভাবে পোস্ট করে না, তাই স্টোরি একটি ম্যানুয়াল রিমাইন্ডার — আপনি নির্ধারিত সময়ে অ্যাপে নিজে পোস্ট করবেন।",
    "a_es": "Un solo techo significa todo en un lugar: un calendario muestra tus campañas y publicaciones sociales juntas, el Crecimiento en Informes compara los últimos 7 días con los 7 días anteriores para cada canal, y las Reglas de respuesta en la Bandeja social sugieren una respuesta cuando el mensaje del cliente contiene tu palabra clave. Las historias son la única excepción: ninguna API de plataforma publica historias automáticamente, así que una historia es un recordatorio manual: la publicas tú mismo en la app a la hora programada.",
    "a_fr": "Tout-en-un signifie tout au même endroit : un seul calendrier affiche vos campagnes et vos publications sociales ensemble, la Croissance dans les Rapports compare les 7 derniers jours aux 7 jours précédents pour chaque canal, et les Règles de réponse dans la Boîte sociale suggèrent une réponse quand le message du client contient votre mot-clé. Les stories sont la seule exception : aucune API de plateforme ne publie les stories automatiquement, donc une story est un rappel manuel — vous la publiez vous-même dans l'application à l'heure prévue.",
    "a_pt": "Um só teto significa tudo num só lugar: um calendário mostra suas campanhas e postagens sociais juntas, o Crescimento nos Relatórios compara os últimos 7 dias com os 7 dias anteriores para cada canal, e as Regras de resposta na Caixa social sugerem uma resposta quando a mensagem do cliente contém sua palavra-chave. Os stories são a única exceção: nenhuma API de plataforma publica stories automaticamente, então um story é um lembrete manual — você mesmo publica no app no horário agendado.",
    "a_tr": "Tek çatı, her şeyin tek yerde olması demek: bir takvim kampanyalarınızı ve sosyal gönderilerinizi birlikte gösterir, Raporlardaki Büyüme her kanal için son 7 günü önceki 7 günle karşılaştırır ve Sosyal Gelen Kutusundaki Yanıt Kuralları, müşteri mesajı anahtar kelimenizi içerdiğinde bir yanıt önerir. Hikâyeler tek istisnadır: hiçbir platform API'si hikâyeleri otomatik paylaşmaz, bu yüzden hikâye manuel bir hatırlatmadır — belirlenen saatte uygulamadan kendiniz paylaşırsınız.",
    "a_id": "Satu atap berarti semuanya di satu tempat: satu kalender menampilkan kampanye dan postingan sosial Anda bersama, Pertumbuhan di Laporan membandingkan 7 hari terakhir dengan 7 hari sebelumnya untuk setiap channel, dan Aturan Balasan di Kotak Masuk Sosial menyarankan balasan saat pesan pelanggan mengandung kata kunci Anda. Story adalah satu-satunya pengecualian: tidak ada API platform yang memposting story otomatis, jadi story adalah pengingat manual — Anda mempostingnya sendiri di aplikasi pada waktu yang dijadwalkan.",
    "a_zh": "一站式意味着一切尽在一处：一个日历同时显示您的营销活动和社交帖子，报告中的增长会比较每个渠道最近 7 天与前 7 天的数据，社交收件箱中的回复规则会在客户消息包含您的关键词时建议回复。快拍是唯一的例外：没有任何平台 API 会自动发布快拍，因此快拍是手动提醒——您需要在预定时间在应用中自行发布。",
    "a_ru": "«Всё под одной крышей» означает всё в одном месте: один календарь показывает ваши кампании и соцпосты вместе, Рост в Отчётах сравнивает последние 7 дней с предыдущими 7 днями для каждого канала, а Правила ответов в Социальном входящем предлагают ответ, когда сообщение клиента содержит ваше ключевое слово. Истории — единственное исключение: ни один API платформы не публикует истории автоматически, поэтому история — это ручное напоминание: вы публикуете её сами в приложении в запланированное время.",
    "a_de": "One Roof bedeutet alles an einem Ort: Ein Kalender zeigt deine Kampagnen und Social Posts gemeinsam, Wachstum in den Berichten vergleicht die letzten 7 Tage mit den vorherigen 7 Tagen für jeden Kanal, und Antwortregeln im Social-Posteingang schlagen eine Antwort vor, wenn die Nachricht eines Kunden dein Schlüsselwort enthält. Stories sind die einzige Ausnahme: Keine Plattform-API postet Stories automatisch, also ist eine Story eine manuelle Erinnerung — du postest sie selbst in der App zur geplanten Zeit.",
    "a_ja": "ワンルーフとは、すべてが一か所にあることです。1つのカレンダーにキャンペーンとソーシャル投稿が一緒に表示され、レポートの成長では各チャンネルの直近7日間とその前の7日間を比較し、ソーシャル受信箱の返信ルールは、顧客のメッセージにキーワードが含まれている場合に返信を提案します。ストーリーだけが例外です。どのプラットフォームAPIもストーリーを自動投稿しないため、ストーリーは手動リマインダーであり、予定時刻にアプリで自分で投稿します。"
  }  ,{
    "id": "integrations",
    "cat": "Settings",
    "kw": ["integrations", "connect", "chatgpt", "claude", "ai connect", "connect ai", "whatsapp connect", "api", "gemini"],
    "q": "Where do I connect WhatsApp, Email, SMS and my own AI?",
    "a": "Open the Integrations page from the sidebar. WhatsApp, Email and SMS connections are set up there. Connect Your AI (ChatGPT, Claude, Gemini, Z.ai) is a Pro feature on the same page: your AI drafts campaigns and reports, and you approve before anything sends or spends wallet balance.",
    "q_ur": "WhatsApp، Email، SMS اور اپنی AI کہاں سے جوڑوں؟",
    "a_ur": "سائیڈبار سے Integrations پیج کھولیں۔ WhatsApp، Email اور SMS کی کنکشن وہیں سیٹ ہوتی ہیں۔ Connect Your AI (ChatGPT، Claude، Gemini، Z.ai) اسی پیج پر Pro فیچر ہے: آپ کی AI کیمپین اور رپورٹ کا ڈرافٹ بنائے گی، اور بھیجنے یا والیٹ سے کٹوتی سے پہلے آپ کی منظوری لازم ہوگی۔",
    "q_ar": "أين أربط واتساب والبريد والرسائل وذكائي الاصطناعي؟",
    "a_ar": "افتح صفحة التكاملات من الشريط الجانبي. هناك تُضبط اتصالات واتساب والبريد والرسائل النصية. ربط ذكائك الاصطناعي (ChatGPT وClaude وGemini وZ.ai) ميزة Pro في نفس الصفحة: يعدّ الذكاء المسودات والتقارير، وتوافق أنت قبل أي إرسال أو خصم من المحفظة.",
    "q_fa": "واتساپ، ایمیل، پیامک و هوش مصنوعی خود را کجا وصل کنم؟",
    "a_fa": "صفحه یکپارچه‌سازی را از نوار کناری باز کنید. اتصال‌های واتساپ، ایمیل و پیامک آنجا تنظیم می‌شوند. اتصال هوش مصنوعی شما (ChatGPT، Claude، Gemini، Z.ai) ویژگی Pro در همان صفحه است: هوش مصنوعی پیش‌نویس و گزارش می‌سازد و پیش از ارسال یا کسر از کیف پول، تأیید شما لازم است.",
    "q_hi": "WhatsApp, Email, SMS और अपना AI कहाँ जोड़ूँ?",
    "a_hi": "साइडबार से Integrations पेज खोलें। WhatsApp, Email और SMS कनेक्शन वहीं सेट होते हैं। Connect Your AI (ChatGPT, Claude, Gemini, Z.ai) उसी पेज पर Pro फीचर है: आपका AI ड्राफ्ट और रिपोर्ट बनाएगा, और भेजने या वॉलेट से कटौती से पहले आपकी मंज़ूरी ज़रूरी होगी।",
    "q_bn": "WhatsApp, Email, SMS এবং আমার AI কোথায় সংযোগ করব?",
    "a_bn": "সাইডবার থেকে Integrations পেজ খুলুন। WhatsApp, Email ও SMS সংযোগ সেখানেই সেট হয়। Connect Your AI (ChatGPT, Claude, Gemini, Z.ai) একই পেজে Pro ফিচার: আপনার AI ড্রাফ্ট ও রিপোর্ট বানাবে, আর পাঠানো বা ওয়ালেট থেকে কাটার আগে আপনার অনুমোদন লাগবে।",
    "q_es": "¿Dónde conecto WhatsApp, Email, SMS y mi propia IA?",
    "a_es": "Abre la página Integraciones desde la barra lateral. Allí se configuran WhatsApp, Email y SMS. Conecta tu IA (ChatGPT, Claude, Gemini, Z.ai) es una función Pro en la misma página: tu IA prepara borradores e informes, y tú apruebas antes de enviar o gastar saldo.",
    "q_fr": "Où connecter WhatsApp, Email, SMS et ma propre IA ?",
    "a_fr": "Ouvrez la page Intégrations depuis la barre latérale. WhatsApp, Email et SMS s'y configurent. Connectez votre IA (ChatGPT, Claude, Gemini, Z.ai) est une fonction Pro sur la même page : votre IA prépare brouillons et rapports, et vous approuvez avant tout envoi ou débit du portefeuille.",
    "q_pt": "Onde conecto WhatsApp, Email, SMS e minha própria IA?",
    "a_pt": "Abra a página Integrações na barra lateral. WhatsApp, Email e SMS são configurados lá. Conecte sua IA (ChatGPT, Claude, Gemini, Z.ai) é um recurso Pro na mesma página: sua IA prepara rascunhos e relatórios, e você aprova antes de enviar ou debitar a carteira.",
    "q_tr": "WhatsApp, E-posta, SMS ve kendi AI'mı nereden bağlarım?",
    "a_tr": "Kenar çubuğundan Entegrasyonlar sayfasını açın. WhatsApp, E-posta ve SMS bağlantıları orada kurulur. AI'nızı Bağlayın (ChatGPT, Claude, Gemini, Z.ai) aynı sayfada bir Pro özelliğidir: AI'nız taslak ve rapor hazırlar, gönderim veya cüzdan kesintisinden önce onayınız gerekir.",
    "q_id": "Di mana saya menghubungkan WhatsApp, Email, SMS, dan AI saya?",
    "a_id": "Buka halaman Integrasi dari sidebar. Koneksi WhatsApp, Email, dan SMS diatur di sana. Hubungkan AI Anda (ChatGPT, Claude, Gemini, Z.ai) adalah fitur Pro di halaman yang sama: AI Anda membuat draf dan laporan, dan Anda menyetujui sebelum pengiriman atau pemotongan saldo.",
    "q_zh": "在哪里连接 WhatsApp、Email、SMS 和我自己的 AI？",
    "a_zh": "从侧边栏打开“集成”页面。WhatsApp、Email 和 SMS 连接在那里设置。“连接您的 AI”（ChatGPT、Claude、Gemini、Z.ai）是同一页面上的 Pro 功能：您的 AI 准备草稿和报告，发送或扣款前需要您的批准。",
    "q_ru": "Где подключить WhatsApp, Email, SMS и свой ИИ?",
    "a_ru": "Откройте страницу «Интеграции» в боковом меню. Там настраиваются WhatsApp, Email и SMS. «Подключите свой ИИ» (ChatGPT, Claude, Gemini, Z.ai) — функция Pro на той же странице: ИИ готовит черновики и отчёты, а вы одобряете перед отправкой или списанием с кошелька.",
    "q_de": "Wo verbinde ich WhatsApp, E-Mail, SMS und meine eigene KI?",
    "a_de": "Öffnen Sie die Seite Integrationen in der Seitenleiste. Dort werden WhatsApp, E-Mail und SMS eingerichtet. Verbinden Sie Ihre KI (ChatGPT, Claude, Gemini, Z.ai) ist eine Pro-Funktion auf derselben Seite: Ihre KI erstellt Entwürfe und Berichte, und Sie genehmigen vor jedem Versand oder jeder Abbuchung.",
    "q_ja": "WhatsApp、Email、SMS、自分のAIはどこで接続しますか？",
    "a_ja": "サイドバーから「連携」ページを開いてください。WhatsApp、Email、SMSの接続はそこで設定します。「AIを接続」（ChatGPT、Claude、Gemini、Z.ai）は同じページのPro機能です。AIが下書きとレポートを作成し、送信やウォレット引き落としの前にあなたの承認が必要です。"
  }

];

(function(){
  var KB = window.SUPPORT_KB || [];
  function lang(){ try { return window.__bmsLang || localStorage.getItem("lang") || "en"; } catch(e){ return "en"; } }
  function t(k){
    var l = lang();
    try { if (typeof LM_LANG !== "undefined" && LM_LANG[l] && LM_LANG[l][k]) return LM_LANG[l][k]; } catch(e){}
    try { if (typeof LM_LANG !== "undefined" && LM_LANG.en && LM_LANG.en[k]) return LM_LANG.en[k]; } catch(e){}
    var FB = {bot_title:"Support AI", bot_hello:"Hi! Ask me anything about the software.", bot_ph:"Type your question...", bot_nomatch:"I couldn't find an exact answer. Try one of these topics or open the FAQs page."};
    return FB[k] || ({folder_notconn:"Not connected",folder_conn:"Connected"}[k] || k.replace(/_/g," ").replace(/^./,function(c){return c.toUpperCase();}));
  }
  function qOf(e){ var l = lang(); if (l === "en") return e.q; return e["q_" + l] || e.q; }
  function aOf(e){ var l = lang(); if (l === "en") return e.a; return e["a_" + l] || e.a; }
  function norm(s){ return (s || "").toLowerCase().replace(/[\u064B-\u0652\u0640]/g,""); }
  function score(q, e){
    var s = 0, nq = norm(q);
    (e.kw || []).forEach(function(k){ if (nq.indexOf(norm(k)) !== -1) s += 3; });
    norm(e.q).split(/[^a-z0-9\u0600-\u06FF\u0900-\u097F\u0980-\u09FF\u0400-\u04FF]+/).forEach(function(w){ if (w.length > 2 && nq.indexOf(w) !== -1) s += 1; });
    if (e.q_ur) norm(e.q_ur).split(/[^a-z0-9\u0600-\u06FF\u0900-\u097F\u0980-\u09FF\u0400-\u04FF]+/).forEach(function(w){ if (w.length > 2 && nq.indexOf(w) !== -1) s += 2; });
    var lq = e["q_" + lang()]; if (lq){ norm(lq).split(/[^a-z0-9\u0600-\u06FF\u0900-\u097F\u0980-\u09FF\u0400-\u04FF]+/).forEach(function(w){ if (w.length > 2 && nq.indexOf(w) !== -1) s += 2; }); if (nq.indexOf(norm(lq)) !== -1) s += 10; }
    return s;
  }
  function best(q){
    var top = null, ts = 0;
    KB.forEach(function(e){ var s = score(q, e); if (s > ts) { ts = s; top = e; } });
    return ts > 0 ? top : null;
  }

  window.LM_BCP47 = {en:"en-US",ur:"ur-PK",ar:"ar-SA",fa:"fa-IR",hi:"hi-IN",bn:"bn-BD",es:"es-ES",fr:"fr-FR",pt:"pt-PT",tr:"tr-TR",id:"id-ID",zh:"zh-CN",ru:"ru-RU",de:"de-DE",ja:"ja-JP"};
  window.LM_listen = function(inputEl){
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR){ alert(t("voice_no_support")); return; }
    var rec = new SR();
    rec.lang = window.LM_BCP47[lang()] || "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = function(ev){
      var txt = (ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || "";
      if (txt && inputEl){ inputEl.value = (inputEl.value ? inputEl.value + " " : "") + txt; try { inputEl.dispatchEvent(new Event("input")); } catch(e){} inputEl.focus(); }
    };
    rec.onerror = function(){};
    try { rec.start(); } catch(e){}
  };
  window.LM_speak = function(text){
    try {
      if (!("speechSynthesis" in window) || !text) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      var loc = window.LM_BCP47[lang()] || "en-US";
      u.lang = loc;
      var vs = window.speechSynthesis.getVoices() || [];
      var v = null;
      for (var i = 0; i < vs.length; i++){ if (vs[i].lang && vs[i].lang.toLowerCase().indexOf(loc.slice(0, 2).toLowerCase()) === 0){ v = vs[i]; break; } }
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch(e){}
  };
  var themeBtn = "#0a7d4f";
  try { var _lt = JSON.parse(localStorage.getItem("lm_theme") || "{}"); if (_lt.button) themeBtn = _lt.button; } catch(e){}
  var css = ".sb-btn{position:fixed;right:18px;bottom:18px;width:58px;height:58px;border-radius:50%;background:'+themeBtn+';color:#fff;border:none;font-size:26px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3);z-index:9999}"
  + ".sb-panel{position:fixed;right:18px;bottom:86px;width:360px;max-width:92vw;height:480px;max-height:75vh;background:var(--bms-card,#fff);color:inherit;border:1px solid #d8e2dc;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.25);z-index:9999;display:flex;flex-direction:column;overflow:hidden;font-family:inherit}"
  + ".sb-head{background:'+themeBtn+';color:#fff;padding:12px 14px;font-weight:700;display:flex;justify-content:space-between;align-items:center}"
  + ".sb-head a{color:#fff;font-size:13px;margin-right:10px;text-decoration:underline}"
  + ".sb-head button{background:none;border:none;color:#fff;font-size:16px;cursor:pointer}"
  + ".sb-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:var(--bms-bg1,#f4f7f5)}"
  + ".sb-m{max-width:85%;padding:9px 12px;border-radius:12px;font-size:14px;line-height:1.5;white-space:pre-wrap}"
  + ".sb-bot{background:var(--bms-card,#fff);color:inherit;border:1px solid #d8e2dc;align-self:flex-start}"
  + ".sb-user{background:'+themeBtn+';color:#fff;align-self:flex-end}"
  + ".sb-chips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px;background:var(--bms-card,#fff);border-top:1px solid #eee}"
  + ".sb-chips button{background:var(--bms-bg1,#e8f5ee);border:1px solid '+themeBtn+';color:'+themeBtn+';border-radius:16px;padding:5px 10px;font-size:12px;cursor:pointer}"
  + ".sb-input{display:flex;border-top:1px solid #eee;padding:8px}"
  + ".sb-input input{flex:1;border:1px solid #ccc;border-radius:8px;padding:9px 10px;font-size:14px}"
  + ".sb-input button{background:'+themeBtn+';color:#fff;border:none;border-radius:8px;padding:0 14px;margin-left:8px;font-size:16px;cursor:pointer}"
  + 'html[dir="rtl"] .sb-btn{right:18px;left:auto}'
  + 'html[dir="rtl"] .sb-panel{right:18px;left:auto}';
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var btn = document.createElement("button"); btn.id = "sbBtn"; btn.className = "sb-btn"; btn.textContent = "💬 Support"; btn.title = "Support";
  var panel = document.createElement("div"); panel.id = "sbPanel"; panel.className = "sb-panel"; panel.style.display = "none";
  panel.innerHTML = '<div class="sb-head"><span>🤖 <span id="sbTitle"></span></span><span><a href="/faq.html">FAQs</a><button id="sbSpeak" title="Voice on/off">🔊</button><button id="sbClose">✕</button></span></div><div id="sbMsgs" class="sb-msgs"></div><div id="sbChips" class="sb-chips"></div><div class="sb-input"><input id="sbText" type="text"><button id="sbMic" title="Speak">🎙️</button><button id="sbSend">➤</button></div>';
  document.body.appendChild(btn); document.body.appendChild(panel);
  var msgs = panel.querySelector("#sbMsgs"), input = panel.querySelector("#sbText");
  var CHIP_IDS = ["start","campaigns_create","wallet","planner","subscription"];
  function addMsg(txt, who){
    var d = document.createElement("div"); d.className = "sb-m sb-" + who; d.textContent = txt;
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
  }
  function renderChips(){
    var c = panel.querySelector("#sbChips"); c.innerHTML = "";
    CHIP_IDS.forEach(function(id){
      var e = KB.filter(function(x){ return x.id === id; })[0]; if (!e) return;
      var b = document.createElement("button"); b.textContent = qOf(e);
      b.onclick = function(){ ask(qOf(e)); }; c.appendChild(b);
    });
  }
  var speakOn = true;
  function ask(q){
    addMsg(q, "user");
    var e = best(q);
    var ans;
    if (e) { ans = aOf(e); addMsg(ans, "bot"); }
    else {
      ans = t("bot_nomatch");
      addMsg("🤖 ...", "bot");
      fetch("https://knobvpnvbvdgogkmldby.supabase.co/functions/v1/ai-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": window.LM_KEY || "", "Authorization": "Bearer " + (window.LM_KEY || "") },
        body: JSON.stringify({ prompt: "You are the support assistant of BMS software (business management: sales, stock, staff, invoices and bookings). STRICT RULE - Answer ONLY the question asked, in 2-3 short sentences. Do not add extra sections or advice the customer did not ask for. If unsure, suggest opening a support ticket from the Guide page. Question: " + q, language: lang() })
      }).then(function(r){ return r.json(); }).then(function(d){
        var a = (d && d.text) ? d.text : ans;
        addMsg(a, "bot");
        if (speakOn) window.LM_speak(a);
      }).catch(function(){ addMsg(ans, "bot"); });
      return;
    }
    if (speakOn) window.LM_speak(ans);
  }
  function send(){ var q = input.value.trim(); if (!q) return; input.value = ""; ask(q); }
  var opened = false;
  btn.onclick = function(){
    var show = panel.style.display === "none";
    panel.style.display = show ? "flex" : "none";
    if (show) { panel.querySelector("#sbTitle").textContent = t("bot_title"); input.placeholder = t("bot_ph"); renderChips(); if (!opened) { opened = true; addMsg(t("bot_hello"), "bot"); } }
  };
  panel.querySelector("#sbClose").onclick = function(){ panel.style.display = "none"; };
  panel.querySelector("#sbSpeak").onclick = function(){ speakOn = !speakOn; this.textContent = speakOn ? "🔊" : "🔇"; if (!speakOn && ("speechSynthesis" in window)) window.speechSynthesis.cancel(); };
  panel.querySelector("#sbMic").onclick = function(){ window.LM_listen(input); };
  panel.querySelector("#sbSend").onclick = send;
  input.addEventListener("keydown", function(ev){ if (ev.key === "Enter") send(); });
})();

/* Branleash Folder (v84) — customer local folder storage.
   File System Access API (Chrome/Edge on desktop): the customer picks a folder
   (or creates one in the picker with "New folder"); its handle is kept in
   IndexedDB (NOT localStorage — a folder handle cannot live there). The browser
   asks permission again on each visit; nothing is read or written without it.
   Uploads save a copy into the folder when connected; Supabase Storage stays
   the fallback. Mobile / Safari / Firefox cannot grant lasting folder access —
   the panel says so honestly and offers a read-only folder preview instead.
   v84 HANG FIX: the folder is NEVER scanned on page load. restore() only
   re-checks permission and shows the last cached count/size from localStorage.
   A real scan runs ONLY when the user taps "Create / Choose folder" or
   "Refresh folder info", capped at 200 files / 2 levels deep, chunked so the
   page never blocks, with a 5-second timeout. Saving a copy only bumps the
   cached count instead of re-scanning the whole folder. Every folder API call
   is feature-detected and wrapped in try/catch, so an unsupported browser or
   a denied permission can never freeze the page. No SQL, no schema change.
   Files are never deleted without confirmation. */
(function(){
  var DB_NAME = "branleash-folder";
  var STORE = "handles";
  var HANDLE_KEY = "main";
  var CACHE_KEY = "blf-stats-v1";   /* localStorage: {files, bytes, truncated, at} */
  var MAX_SCAN_FILES = 200;
  var MAX_SCAN_DEPTH = 2;           /* the folder itself is depth 0 */
  var SCAN_TIMEOUT_MS = 5000;
  var SCAN_YIELD_EVERY = 25;        /* yield to the UI thread this often */
  var supported = false;
  try { supported = ("showDirectoryPicker" in window) && ("indexedDB" in window); } catch(e){ supported = false; }
  var handle = null;
  var folderName = null;
  var folderStats = null;   /* {files, bytes, truncated} — cached, or from a user-tapped scan */
  var cloudCount = null;    /* media_library rows, set by Planner loadMedia or counted here */
  var cloudTried = false;
  var scanInProgress = false;
  var scannedThisSession = false;

  function idbOpen(){
    return new Promise(function(res, rej){
      var r;
      try { r = indexedDB.open(DB_NAME, 1); } catch(e){ rej(e); return; }
      r.onupgradeneeded = function(){ try { r.result.createObjectStore(STORE); } catch(e){} };
      r.onsuccess = function(){ res(r.result); };
      r.onerror = function(){ rej(r.error || new Error("indexedDB error")); };
    });
  }
  function idbGet(key){
    return idbOpen().then(function(db){
      return new Promise(function(res){
        try {
          var t = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
          t.onsuccess = function(){ res(t.result || null); };
          t.onerror = function(){ res(null); };
        } catch(e){ res(null); }
      });
    }).catch(function(){ return null; });
  }
  function idbPut(key, val){
    return idbOpen().then(function(db){
      return new Promise(function(res, rej){
        try {
          var tx = db.transaction(STORE, "readwrite");
          tx.objectStore(STORE).put(val, key);
          tx.oncomplete = function(){ res(true); };
          tx.onerror = function(){ rej(tx.error || new Error("put failed")); };
        } catch(e){ rej(e); }
      });
    });
  }
  function idbDel(key){
    return idbOpen().then(function(db){
      return new Promise(function(res){
        try {
          var tx = db.transaction(STORE, "readwrite");
          tx.objectStore(STORE).delete(key);
          tx.oncomplete = function(){ res(true); };
          tx.onerror = function(){ res(false); };
        } catch(e){ res(false); }
      });
    }).catch(function(){ return false; });
  }
  function fmtBytes(n){
    if (n === null || n === undefined) return "—";
    if (n < 1024) return n + " B";
    if (n < 1024*1024) return (n/1024).toFixed(1) + " KB";
    if (n < 1024*1024*1024) return (n/1024/1024).toFixed(1) + " MB";
    return (n/1024/1024/1024).toFixed(2) + " GB";
  }
  function all(sel){ try { return Array.prototype.slice.call(document.querySelectorAll(sel)); } catch(e){ return []; } }
  function setText(sel, txt){ all(sel).forEach(function(el){ el.textContent = txt; }); }
  function setShow(sel, show){ all(sel).forEach(function(el){ el.style.display = show ? "" : "none"; }); }
  function t(key){
    try {
      var l = window.__bmsLang || localStorage.getItem("lang") || "en";
      if (window.LM_LANG && LM_LANG[l] && LM_LANG[l][key]) return LM_LANG[l][key];
      if (window.LM_LANG && LM_LANG.en && LM_LANG.en[key]) return LM_LANG.en[key];
    } catch(e){}
    return ({folder_notconn:"Not connected",folder_conn:"Connected"}[key] || key.replace(/_/g," ").replace(/^./,function(c){return c.toUpperCase();}));
  }
  function setMsg(key){ setText("[data-blf-msg]", t(key)); }
  function loadCachedStats(){
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || typeof s.files !== "number" || typeof s.bytes !== "number") return null;
      return { files: s.files, bytes: s.bytes, truncated: !!s.truncated };
    } catch(e){ return null; }
  }
  function saveCachedStats(s){
    try {
      if (!s) localStorage.removeItem(CACHE_KEY);
      else localStorage.setItem(CACHE_KEY, JSON.stringify({ files: s.files, bytes: s.bytes, truncated: !!s.truncated, at: Date.now() }));
    } catch(e){}
  }
  /* Capped, chunked, time-boxed scan. Never throws. Yields to the UI thread
     regularly so the page stays responsive even on a big folder. */
  async function scan(h){
    var files = 0, bytes = 0, truncated = false;
    var deadline = Date.now() + SCAN_TIMEOUT_MS;
    var seen = 0;
    function timedOut(){ return truncated || Date.now() > deadline; }
    function yieldUi(){
      return new Promise(function(res){ try { setTimeout(res, 0); } catch(e){ res(); } });
    }
    async function walk(dir, depth){
      if (timedOut()) return;
      var it = null;
      try {
        if (!dir || typeof dir.values !== "function") return;
        it = dir.values();
      } catch(e){ return; }
      try {
        while (true){
          if (timedOut()) return;
          var step;
          try { step = await it.next(); } catch(e){ return; }
          if (!step || step.done) break;
          var e = step.value;
          if (!e) continue;
          seen++;
          if (seen % SCAN_YIELD_EVERY === 0) await yieldUi();
          if (e.kind === "file"){
            files++;
            try { var f = await e.getFile(); bytes += (f && f.size) || 0; } catch(_){}
            if (files >= MAX_SCAN_FILES){ truncated = true; return; }
          } else if (e.kind === "directory"){
            if (depth < MAX_SCAN_DEPTH) await walk(e, depth + 1);
          }
        }
      } catch(_){}
    }
    try { await walk(h, 0); } catch(_){}
    return { files: files, bytes: bytes, truncated: truncated };
  }
  function getClient(){
    try { if (window.sb) return window.sb; } catch(e){}
    try { if (typeof sb !== "undefined" && sb) return sb; } catch(e){}
    return null;
  }
  function getBusiness(){
    try { if (window.myBusiness && window.myBusiness.id) return window.myBusiness; } catch(e){}
    try { if (typeof myBusiness !== "undefined" && myBusiness && myBusiness.id) return myBusiness; } catch(e){}
    return null;
  }
  async function refreshCloud(){
    if (cloudTried) return;
    cloudTried = true;
    try {
      var client = getClient();
      if (!client || !client.from) return;
      var biz = getBusiness();
      if (biz){
        var r = await client.from("media_library").select("id", { count: "exact", head: true }).eq("business_id", biz.id);
        if (typeof r.count === "number"){ cloudCount = r.count; paint(); }
        return;
      }
      var u = await client.auth.getUser();
      if (!u || !u.data || !u.data.user) return;
      var b = await client.from("businesses").select("id").eq("auth_user_id", u.data.user.id);
      if (!b.data || !b.data.length) return;
      var ids = b.data.map(function(x){ return x.id; });
      var c = await client.from("media_library").select("id", { count: "exact", head: true }).in("business_id", ids);
      if (typeof c.count === "number"){ cloudCount = c.count; paint(); }
    } catch(e){ /* best effort — meter keeps showing "—" */ }
  }
  function paint(){
    var connected = !!handle;
    setText("[data-blf-status]", connected ? t("folder_conn") : t("folder_notconn"));
    setText("[data-blf-name]", connected && folderName ? " — " + folderName : "");
    setShow("[data-blf-disc]", connected);
    setShow("[data-blf-create]", supported && !connected);
    setShow("[data-blf-choose]", supported && !connected);
    setShow("[data-blf-refresh]", connected);
    setShow("[data-blf-mobile]", !supported);
    setShow("[data-blf-fallback]", !supported);
    if (connected && folderStats){
      setText("[data-blf-local]", folderStats.files + (folderStats.truncated ? "+" : "") + " " + t("folder_files") + " • " + fmtBytes(folderStats.bytes));
    } else if (connected){
      setText("[data-blf-local]", "…");
    } else {
      setText("[data-blf-local]", "—");
    }
    setText("[data-blf-cloud]", (cloudCount === null) ? "—" : (cloudCount + " " + t("folder_files")));
    var bar = null;
    try { bar = document.querySelector("[data-blf-bar]"); } catch(e){ bar = null; }
    if (bar){
      var lf = (folderStats && folderStats.files) || 0;
      var total = lf + (cloudCount || 0);
      bar.style.width = total ? Math.round(100 * lf / total) + "%" : "0%";
    }
  }
  async function connect(){
    if (!supported){ setMsg("folder_nosupport"); return { ok:false, reason:"unsupported" }; }
    var h = null;
    try {
      /* Same picker for both buttons: Chrome's picker has a "New folder"
         button, so "Create" = pick a place, press New folder, name it Branleash. */
      h = await window.showDirectoryPicker({ id: "branleash", mode: "readwrite" });
    } catch(e){
      if (e && e.name === "AbortError") return { ok:false, reason:"cancelled" };
      setMsg("folder_nosupport"); return { ok:false, reason:"unsupported" };
    }
    var perm = "prompt";
    try {
      if (h && typeof h.requestPermission === "function") perm = await h.requestPermission({ mode: "readwrite" });
      else perm = "denied";
    } catch(e){ perm = "denied"; }
    if (perm !== "granted"){ setMsg("folder_denied"); return { ok:false, reason:"denied" }; }
    handle = h; folderName = h.name || "";
    try { await idbPut(HANDLE_KEY, h); } catch(e){}
    /* User tapped Connect, so one capped scan is allowed here. */
    try { folderStats = await scan(h); } catch(e){ folderStats = null; }
    saveCachedStats(folderStats);
    scannedThisSession = true;
    paint();
    setMsg("folder_conn");
    refreshCloud();
    return { ok:true, name: folderName };
  }
  async function disconnect(){
    if (!handle) return { ok:false, reason:"not-connected" };
    try { if (!window.confirm(t("folder_disconnect_any"))) return { ok:false, reason:"cancelled" }; }
    catch(e){ return { ok:false, reason:"cancelled" }; }
    handle = null; folderName = null; folderStats = null;
    scannedThisSession = false;
    saveCachedStats(null);
    try { await idbDel(HANDLE_KEY); } catch(e){}
    setMsg("folder_disconnected");
    paint();
    return { ok:true };
  }
  async function saveCopy(file, sub){
    if (!handle || !file) return { ok:false, reason:"not-connected" };
    try {
      var perm = "granted";
      try {
        if (typeof handle.queryPermission === "function") perm = await handle.queryPermission({ mode:"readwrite" });
      } catch(e){ perm = "prompt"; }
      if (perm !== "granted"){
        try {
          if (typeof handle.requestPermission === "function") perm = await handle.requestPermission({ mode:"readwrite" });
          else perm = "denied";
        } catch(e){ perm = "denied"; }
        if (perm !== "granted") return { ok:false, reason:"denied" };
      }
      var dir = handle;
      if (sub) dir = await dir.getDirectoryHandle(sub, { create:true });
      var safe = String(file.name || "file").replace(/[\\/:*?"<>|]/g, "_");
      var fh = await dir.getFileHandle(Date.now() + "_" + safe, { create:true });
      var w = await fh.createWritable();
      await w.write(file);
      await w.close();
      /* v84: no full re-scan after every save — just bump the cached count. */
      if (folderStats){
        folderStats = { files: folderStats.files + 1, bytes: folderStats.bytes + (file.size || 0), truncated: folderStats.truncated };
      } else {
        folderStats = { files: 1, bytes: (file.size || 0), truncated: false };
      }
      saveCachedStats(folderStats);
      paint();
      return { ok:true };
    } catch(e){ return { ok:false, reason: (e && e.name) || "error" }; }
  }
  function previewPickedFolder(input){
    /* Mobile / Safari / Firefox fallback: a folder picked via <input
       webkitdirectory> cannot be kept — show a read-only count only. */
    try {
      var files = input.files || [];
      var bytes = 0, i;
      for (i = 0; i < files.length; i++) bytes += (files[i].size || 0);
      var name = "";
      if (files.length && files[0].webkitRelativePath) name = files[0].webkitRelativePath.split("/")[0];
      setText("[data-blf-fbinfo]", (name || "") + " — " + files.length + " " + t("folder_files") + " • " + fmtBytes(bytes));
      setMsg("folder_mobile");
    } catch(e){}
  }
  function setCloudCount(n){ cloudCount = n; paint(); }
  /* v84: user-tapped refresh ONLY. Never called automatically, never on load. */
  async function refreshFolderInfo(){
    if (!supported){ setMsg("folder_nosupport"); return { ok:false, reason:"unsupported" }; }
    if (!handle){ setMsg("folder_notconn"); return { ok:false, reason:"not-connected" }; }
    if (scanInProgress) return { ok:false, reason:"busy" };
    scanInProgress = true;
    try {
      var perm = "granted";
      try {
        if (typeof handle.queryPermission === "function") perm = await handle.queryPermission({ mode:"readwrite" });
      } catch(e){ perm = "prompt"; }
      if (perm !== "granted"){
        try {
          if (typeof handle.requestPermission === "function") perm = await handle.requestPermission({ mode:"readwrite" });
          else perm = "denied";
        } catch(e){ perm = "denied"; }
        if (perm !== "granted"){ setMsg("folder_denied"); return { ok:false, reason:"denied" }; }
      }
      try { folderStats = await scan(handle); } catch(e){ folderStats = loadCachedStats(); }
      saveCachedStats(folderStats);
      scannedThisSession = true;
      paint();
      setMsg("folder_conn");
      return { ok:true, files: folderStats ? folderStats.files : 0, bytes: folderStats ? folderStats.bytes : 0, truncated: !!(folderStats && folderStats.truncated) };
    } catch(e){
      return { ok:false, reason: (e && e.name) || "error" };
    } finally {
      scanInProgress = false;
    }
  }
  async function restore(){
    /* v84: NEVER scan on page load. Only re-check permission and show the
       cached count/size. A fresh scan happens only when the user taps
       "Refresh folder info" (or Connect). This is the hang fix. */
    if (!supported){ paint(); return; }
    var h = null;
    try { h = await idbGet(HANDLE_KEY); } catch(e){ h = null; }
    if (!h || !h.name){ paint(); return; }
    var perm = "prompt";
    try {
      if (typeof h.queryPermission === "function") perm = await h.queryPermission({ mode:"readwrite" });
      else perm = "prompt";
    } catch(e){ perm = "denied"; }
    if (perm === "granted"){
      handle = h; folderName = h.name || "";
      folderStats = loadCachedStats();
      paint(); refreshCloud();
    } else {
      /* Browser needs a tap to re-grant permission (user gesture required). */
      setMsg("folder_reconnect");
      paint();
    }
  }
  window.BranleashFolder = {
    supported: supported,
    isConnected: function(){ return !!handle; },
    connect: connect,
    disconnect: disconnect,
    saveCopy: saveCopy,
    setCloudCount: setCloudCount,
    previewPickedFolder: previewPickedFolder,
    refreshFolderInfo: refreshFolderInfo,
    refresh: function(){ paint(); refreshCloud(); }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", restore);
  else restore();
})();

