// Справочный контент: эмоции, фразы, книги, пошаговые истории (ru/kk/en)

export const EMOTIONS = [
  { id: 'joy', emoji: 'joy', ru: 'Радость', kk: 'Қуаныш', en: 'Happy', score: 2, color: '#ffd76a' },
  { id: 'calm', emoji: 'calm', ru: 'Спокойно', kk: 'Тыныш', en: 'Calm', score: 1, color: '#9ee6c1' },
  { id: 'tired', emoji: 'tired', ru: 'Устал', kk: 'Шаршадым', en: 'Tired', score: -1, color: '#c9c3f5' },
  { id: 'sad', emoji: 'sad', ru: 'Грустно', kk: 'Мұңдымын', en: 'Sad', score: -2, color: '#9cc4f5' },
  { id: 'fear', emoji: 'fear', ru: 'Страшно', kk: 'Қорқамын', en: 'Scared', score: -2, color: '#d7b8f0' },
  { id: 'angry', emoji: 'angry', ru: 'Злюсь', kk: 'Ашулымын', en: 'Angry', score: -2, color: '#f7a5a0' },
]
export const REASONS = [
  { id: 'lessons', emoji: 'library', ru: 'Уроки', kk: 'Сабақ', en: 'Lessons' },
  { id: 'friends', emoji: 'people', ru: 'Ребята', kk: 'Достар', en: 'Other kids' },
  { id: 'home', emoji: 'home', ru: 'Дом', kk: 'Үй', en: 'Home' },
  { id: 'noise', emoji: 'loud', ru: 'Шумно', kk: 'Шулы', en: 'Noise' },
  { id: 'body', emoji: 'bandage', ru: 'Болит', kk: 'Ауырады', en: 'It hurts' },
  { id: 'other', emoji: 'question', ru: 'Другое', kk: 'Басқа', en: 'Something else' },
]
export const INTENSITY = [
  { v: 1, ru: 'Чуть-чуть', kk: 'Аздап', en: 'A little' },
  { v: 2, ru: 'Средне', kk: 'Орташа', en: 'Medium' },
  { v: 3, ru: 'Очень', kk: 'Қатты', en: 'Very' },
]

export const PHRASE_CATS = [
  { id: 'need', emoji: 'raise', ru: 'Мне нужно', kk: 'Маған керек', en: 'I need' },
  { id: 'feel', emoji: 'heart', ru: 'Чувства', kk: 'Сезім', en: 'Feelings' },
  { id: 'class', emoji: 'school', ru: 'На уроке', kk: 'Сабақта', en: 'In class' },
  { id: 'talk', emoji: 'chat', ru: 'Общение', kk: 'Сөйлесу', en: 'Talking' },
  { id: 'mine', emoji: 'star', ru: 'Мои', kk: 'Менікі', en: 'Mine' },
]
export const PHRASES = [
  { id: 'help', cat: 'need', emoji: 'lifebuoy', ru: 'Мне нужна помощь', kk: 'Маған көмек керек', en: 'I need help' },
  { id: 'out', cat: 'need', emoji: 'door', ru: 'Можно выйти?', kk: 'Шығуға бола ма?', en: 'May I go out?' },
  { id: 'wc', cat: 'need', emoji: 'wc', ru: 'Можно в туалет?', kk: 'Дәретханаға барсам бола ма?', en: 'May I go to the toilet?' },
  { id: 'water', cat: 'need', emoji: 'water', ru: 'Я хочу пить', kk: 'Су ішкім келеді', en: 'I’m thirsty' },
  { id: 'rest', cat: 'need', emoji: 'rest', ru: 'Мне нужно отдохнуть', kk: 'Маған демалу керек', en: 'I need a break' },
  { id: 'scared', cat: 'feel', emoji: 'fear', ru: 'Мне страшно', kk: 'Маған қорқынышты', en: 'I’m scared' },
  { id: 'sadp', cat: 'feel', emoji: 'sad', ru: 'Мне грустно', kk: 'Мен мұңайып тұрмын', en: 'I’m sad' },
  { id: 'loud', cat: 'feel', emoji: 'loud', ru: 'Здесь слишком шумно', kk: 'Мұнда тым шулы', en: 'It’s too loud here' },
  { id: 'alone', cat: 'feel', emoji: 'alone', ru: 'Я хочу побыть один', kk: 'Жалғыз отырғым келеді', en: 'I want to be alone' },
  { id: 'nounder', cat: 'class', emoji: 'thinking', ru: 'Я не понял', kk: 'Мен түсінбедім', en: 'I don’t understand' },
  { id: 'repeat', cat: 'class', emoji: 'repeat', ru: 'Повторите, пожалуйста', kk: 'Қайталап айтыңызшы', en: 'Please say it again' },
  { id: 'write', cat: 'class', emoji: 'writeAnswer', ru: 'Можно я отвечу письменно?', kk: 'Жазбаша жауап берсем бола ма?', en: 'May I answer in writing?' },
  { id: 'slow', cat: 'class', emoji: 'slow', ru: 'Помедленнее, пожалуйста', kk: 'Баяуырақ айтыңызшы', en: 'Slower, please' },
  { id: 'yes', cat: 'talk', emoji: 'yes', ru: 'Да', kk: 'Иә', en: 'Yes' },
  { id: 'no', cat: 'talk', emoji: 'no', ru: 'Нет', kk: 'Жоқ', en: 'No' },
  { id: 'hi', cat: 'talk', emoji: 'wave', ru: 'Привет!', kk: 'Сәлем!', en: 'Hi!' },
  { id: 'thanks', cat: 'talk', emoji: 'thanks', ru: 'Спасибо', kk: 'Рақмет', en: 'Thank you' },
  { id: 'notouch', cat: 'talk', emoji: 'stop', ru: 'Не трогай меня, пожалуйста', kk: 'Мені ұстамашы, өтінемін', en: 'Please don’t touch me' },
  { id: 'play', cat: 'talk', emoji: 'ball', ru: 'Можно с вами?', kk: 'Сендермен бірге болсам бола ма?', en: 'Can I join you?' },
]

export const HELP_REASONS = [
  { id: 'bad', emoji: 'bad', ru: 'Мне плохо', kk: 'Маған жаман', en: 'I feel bad' },
  { id: 'hurt', emoji: 'bandage', ru: 'Болит', kk: 'Ауырады', en: 'It hurts' },
  { id: 'offended', emoji: 'heartBroken', ru: 'Меня обидели', kk: 'Мені ренжітті', en: 'Someone hurt my feelings' },
  { id: 'panic', emoji: 'swirl', ru: 'Тревожно', kk: 'Мазасызмын', en: 'I’m anxious' },
  { id: 'lost', emoji: 'compass', ru: 'Не знаю, куда идти', kk: 'Қайда барарымды білмеймін', en: 'I don’t know where to go' },
]

export const GENRES = [
  { id: 'tales', emoji: 'wand', ru: 'Сказки', kk: 'Ертегілер', en: 'Fairy tales' },
  { id: 'adv', emoji: 'map', ru: 'Приключения', kk: 'Шытырман оқиға', en: 'Adventure' },
  { id: 'animals', emoji: 'paw', ru: 'Про животных', kk: 'Жануарлар туралы', en: 'Animals' },
  { id: 'science', emoji: 'flask', ru: 'Наука', kk: 'Ғылым', en: 'Science' },
  { id: 'comics', emoji: 'burst', ru: 'Комиксы', kk: 'Комикстер', en: 'Comics' },
  { id: 'school', emoji: 'book', ru: 'Учебники', kk: 'Оқулықтар', en: 'Textbooks' },
]
// Тестовый каталог школьной библиотеки (обезличенный демо-набор)
export const BOOKS = [
  { id: 'b1', genre: 'tales', title: 'Қазақ халық ертегілері', author: 'Халық ауыз әдебиеті', count: 3, bilimland: true },
  { id: 'b2', genre: 'tales', title: 'Маленький принц', author: 'А. де Сент-Экзюпери', count: 2 },
  { id: 'b3', genre: 'adv', title: 'Приключения Тома Сойера', author: 'М. Твен', count: 1 },
  { id: 'b4', genre: 'adv', title: 'Робинзон Крузо', author: 'Д. Дефо', count: 0 },
  { id: 'b5', genre: 'animals', title: 'Белый Бим Чёрное ухо', author: 'Г. Троепольский', count: 2 },
  { id: 'b6', genre: 'animals', title: 'Көксерек', author: 'М. Әуезов', count: 1, bilimland: true },
  { id: 'b7', genre: 'science', title: 'Энциклопедия космоса', author: 'Детская энциклопедия', count: 2 },
  { id: 'b8', genre: 'science', title: 'Занимательная физика', author: 'Я. Перельман', count: 1 },
  { id: 'b9', genre: 'comics', title: 'Комикс: Батыр Ер Төстік', author: 'Демо-издание', count: 4 },
  { id: 'b10', genre: 'school', title: 'Математика, 5 класс', author: 'Учебник', count: 6, bilimland: true },
  { id: 'b11', genre: 'school', title: 'Қазақ тілі, 5 сынып', author: 'Оқулық', count: 5, bilimland: true },
]
export const LIB_ACTIONS = [
  { id: 'take', emoji: 'bookOpen', ru: 'Взять книгу', kk: 'Кітап алу', en: 'Borrow a book', say_ru: 'Здравствуйте! Я хочу взять книгу', say_kk: 'Сәлеметсіз бе! Мен кітап алғым келеді', say_en: 'Hello! I would like to borrow a book' },
  { id: 'return', emoji: 'bookReturn', ru: 'Вернуть книгу', kk: 'Кітапты қайтару', en: 'Return a book', say_ru: 'Здравствуйте! Я хочу вернуть книгу', say_kk: 'Сәлеметсіз бе! Мен кітапты қайтарғым келеді', say_en: 'Hello! I would like to return a book' },
  { id: 'find', emoji: 'search', ru: 'Помогите найти', kk: 'Табуға көмектесіңіз', en: 'Help me find', say_ru: 'Здравствуйте! Помогите, пожалуйста, найти книгу', say_kk: 'Сәлеметсіз бе! Кітап табуға көмектесіңізші', say_en: 'Hello! Could you please help me find a book' },
  { id: 'quiet', emoji: 'quiet', ru: 'Посидеть в тишине', kk: 'Тыныш отыру', en: 'Sit in silence', say_ru: 'Здравствуйте! Можно я посижу и почитаю здесь?', say_kk: 'Сәлеметсіз бе! Осында отырып кітап оқысам бола ма?', say_en: 'Hello! May I sit and read here?' },
]
export const BILIMLAND_URL = 'https://bilimland.kz/'

// Пошаговые «социальные истории»: подготовка к ситуации
export const STORIES = [
  { id: 'library', emoji: 'library', ru: 'Иду в библиотеку', kk: 'Кітапханаға барамын', en: 'Going to the library', steps: [
    { e: 'walk', ru: 'Я захожу в библиотеку. Там тихо, и это хорошо.', kk: 'Мен кітапханаға кіремін. Онда тыныш, бұл жақсы.', en: 'I walk into the library. It is quiet there, and that is good.' },
    { e: 'teacher', ru: 'За столом сидит библиотекарь. Она помогает всем ребятам.', kk: 'Үстел басында кітапханашы отыр. Ол барлық балаларға көмектеседі.', en: 'The librarian sits at the desk. She helps all the kids.' },
    { e: 'phone', ru: 'Если не хочу говорить, я открываю «Библиотеку» в телефоне.', kk: 'Сөйлегім келмесе, телефоннан «Кітапхана» бөлімін ашамын.', en: 'If I don’t want to talk, I open “Library” on my phone.' },
    { e: 'show', ru: 'Я показываю экран. Можно просто показать, ничего не говорить.', kk: 'Мен экранды көрсетемін. Ештеңе айтпай-ақ көрсетсем болады.', en: 'I show the screen. I can just show it and say nothing.' },
    { e: 'hourglass', ru: 'Иногда нужно подождать. Я могу посидеть и подышать.', kk: 'Кейде күту керек. Мен отырып, тыныс ала аламын.', en: 'Sometimes I need to wait. I can sit and breathe.' },
    { e: 'bookOpen', ru: 'Я получаю книгу. Я молодец!', kk: 'Мен кітапты аламын. Мен жарайсыңмын!', en: 'I get my book. Well done me!' },
  ]},
  { id: 'canteen', emoji: 'plate', ru: 'Иду в столовую', kk: 'Асханаға барамын', en: 'Going to the canteen', steps: [
    { e: 'bell', ru: 'Звенит звонок. В столовой бывает шумно, это нормально.', kk: 'Қоңырау соғылады. Асханада шулы болуы мүмкін, бұл қалыпты.', en: 'The bell rings. The canteen can be noisy, and that is okay.' },
    { e: 'headphones', ru: 'Если очень шумно, я могу сесть с краю.', kk: 'Қатты шулы болса, шетке отыра аламын.', en: 'If it is very loud, I can sit at the edge.' },
    { e: 'queue', ru: 'Я встаю в очередь и жду.', kk: 'Мен кезекке тұрып, күтемін.', en: 'I stand in line and wait.' },
    { e: 'phone', ru: 'Могу показать карточку «Спасибо» или «Я хочу пить».', kk: '«Рақмет» немесе «Су ішкім келеді» карточкасын көрсете аламын.', en: 'I can show the “Thank you” or “I’m thirsty” card.' },
    { e: 'joy', ru: 'Я поел. Я справился!', kk: 'Мен тамақтандым. Мен жеңдім!', en: 'I have eaten. I did it!' },
  ]},
  { id: 'question', emoji: 'raise', ru: 'Задать вопрос учителю', kk: 'Мұғалімге сұрақ қою', en: 'Asking the teacher a question', steps: [
    { e: 'thinking', ru: 'Я чего-то не понял. Так бывает у всех.', kk: 'Мен бірдеңені түсінбедім. Бұл бәрінде болады.', en: 'I didn’t understand something. It happens to everyone.' },
    { e: 'stop', ru: 'Я могу поднять руку или положить телефон на край парты.', kk: 'Қолымды көтере аламын немесе телефонды партаның шетіне қоя аламын.', en: 'I can raise my hand or put my phone on the edge of the desk.' },
    { e: 'phone', ru: 'Я показываю карточку «Я не понял».', kk: '«Мен түсінбедім» карточкасын көрсетемін.', en: 'I show the “I don’t understand” card.' },
    { e: 'teacher', ru: 'Учитель подойдёт и объяснит ещё раз.', kk: 'Мұғалім келіп, қайта түсіндіреді.', en: 'The teacher will come and explain again.' },
  ]},
]

export const ROLE_LABEL = {
  child: { ru: 'Ученик', kk: 'Оқушы', en: 'Student' },
  teacher: { ru: 'Классный руководитель', kk: 'Сынып жетекшісі', en: 'Class teacher' },
  psych: { ru: 'Школьный психолог', kk: 'Мектеп психологы', en: 'School psychologist' },
  parent: { ru: 'Родитель', kk: 'Ата-ана', en: 'Parent' },
  librarian: { ru: 'Библиотекарь', kk: 'Кітапханашы', en: 'Librarian' },
}

// Простой фильтр недопустимых слов в переписке детей (демо-список)
export const BLOCKED_WORDS = ['дурак', 'тупой', 'идиот', 'урод', 'лох', 'ақымақ', 'есек', 'жынды', 'stupid', 'idiot', 'dumb', 'loser', 'ugly']

// Готовые квесты (задания от взрослого): заголовок и маленькие шаги
export const QUEST_TEMPLATES = [
  { id: 'section', icon: 'run', ru: 'Сходить в секцию', kk: 'Үйірмеге бару', en: 'Go to your club',
    steps: [{ ru: 'Собрать форму', kk: 'Киімді жинау', en: 'Pack your kit' }, { ru: 'Дойти до секции', kk: 'Үйірмеге жету', en: 'Get to the club' }, { ru: 'Позаниматься', kk: 'Жаттығу', en: 'Do the practice' }] },
  { id: 'library', icon: 'library', ru: 'Взять книгу в библиотеке', kk: 'Кітапханадан кітап алу', en: 'Get a book from the library',
    steps: [{ ru: 'Выбрать книгу в Qalai', kk: 'Qalai-да кітап таңдау', en: 'Pick a book in Qalai' }, { ru: 'Показать карточку библиотекарю', kk: 'Карточканы кітапханашыға көрсету', en: 'Show the card to the librarian' }, { ru: 'Взять книгу', kk: 'Кітапты алу', en: 'Take the book' }] },
  { id: 'hello', icon: 'wave', ru: 'Поздороваться с одноклассником', kk: 'Сыныптасыңмен амандасу', en: 'Say hi to a classmate',
    steps: [{ ru: 'Выбрать, с кем', kk: 'Кіммен екенін таңдау', en: 'Choose who' }, { ru: 'Сказать «Привет» или показать карточку', kk: '«Сәлем» деу немесе карточканы көрсету', en: 'Say “Hi” or show a card' }] },
  { id: 'read', icon: 'bookOpen', ru: 'Прочитать 10 страниц', kk: '10 бет оқу', en: 'Read 10 pages', steps: [] },
  { id: 'home', icon: 'home', ru: 'Помочь дома', kk: 'Үйде көмектесу', en: 'Help at home',
    steps: [{ ru: 'Спросить, чем помочь', kk: 'Немен көмектесуге болатынын сұрау', en: 'Ask how you can help' }, { ru: 'Сделать', kk: 'Орындау', en: 'Do it' }] },
  { id: 'walk', icon: 'walk', ru: 'Погулять 20 минут', kk: '20 минут серуендеу', en: 'Go for a 20-minute walk', steps: [] },
]
