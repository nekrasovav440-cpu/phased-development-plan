import type { Scenario } from "@/features/files/scenarioSchema";

// Встроенный сценарий «Отвечает один». Все числа правил живут здесь, а не в коде движка.
export const builtinScenario: Scenario = {
  formatVersion: 1,
  kind: "scenario",
  id: "otvechaet-odin",
  version: 1,
  title: "Отвечает один",
  topic: "Как ответить клиенту, если сразу не знаешь ответа",
  durationSec: 180,
  participants: [
    {
      id: "dilnoza",
      name: "Дилноза",
      startLevel: 75,
      initiative: true,
      prefersChat: false,
      answerDelaySec: 3,
      replies: {
        askExperience:
          "У меня так было на прошлой работе: клиент спросил про возврат, а я не знала. Сказала: «Уточню и вернусь через десять минут» — и вернулась.",
        applyRule:
          "Я бы сказала: «Хороший вопрос, не хочу отвечать наугад. Проверю и напишу вам до конца дня».",
        chat: "Признать, что не знаю, и назвать срок ответа!",
      },
    },
    {
      id: "aziz",
      name: "Азиз",
      startLevel: 75,
      initiative: false,
      prefersChat: false,
      answerDelaySec: 8,
      replies: {
        askExperience:
          "Однажды я ответил клиенту наугад про сроки доставки и ошибся. Потом пришлось извиняться, это было хуже, чем сразу признаться.",
        applyRule:
          "Наверное, так: «Сейчас у меня нет точного ответа. Я уточню у коллег и перезвоню вам сегодня до шести».",
        chat: "Не выдумывать ответ, а взять паузу.",
      },
    },
    {
      id: "kamila",
      name: "Камила",
      startLevel: 75,
      initiative: false,
      prefersChat: true,
      answerDelaySec: 8,
      replies: {
        askExperience:
          "Мне самой как клиенту говорили «не знаю» и на этом всё. Было неприятно: непонятно, что дальше.",
        applyRule:
          "«Мне нужно это проверить. Подскажите, как вам удобнее получить ответ — в чате или звонком?»",
        chat: "Спросить, как клиенту удобнее получить ответ.",
      },
    },
    {
      id: "timur",
      name: "Тимур",
      startLevel: 75,
      initiative: false,
      prefersChat: false,
      answerDelaySec: 10,
      replies: {
        askExperience:
          "Я обычно тяну время общими фразами. Клиенты это чувствуют и начинают переспрашивать.",
        applyRule:
          "Попробую: «Я не готов ответить точно прямо сейчас. Запишу ваш вопрос и вернусь с ответом завтра утром».",
        chat: "Записать вопрос клиента дословно.",
      },
    },
    {
      id: "nigora",
      name: "Нигора",
      startLevel: 75,
      initiative: false,
      prefersChat: true,
      answerDelaySec: 12,
      replies: {
        askExperience:
          "У меня пока мало опыта с клиентами. Но я боюсь, что «не знаю» прозвучит непрофессионально.",
        applyRule:
          "«Спасибо за вопрос. Мне нужно время, чтобы дать вам точный ответ. Вернусь через час».",
        chat: "Поблагодарить за вопрос и назвать время.",
      },
    },
    {
      id: "rustam",
      name: "Рустам",
      startLevel: 75,
      initiative: false,
      prefersChat: false,
      answerDelaySec: 14,
      replies: {
        askExperience:
          "Был случай: я пообещал уточнить и забыл. Клиент написал жалобу. С тех пор ставлю себе напоминание.",
        applyRule:
          "Скажу так: «Точного ответа у меня сейчас нет. Я узнаю и сам свяжусь с вами сегодня».",
        chat: "Обязательно вернуться с ответом, как обещал.",
      },
    },
  ],
  actions: {
    individual: ["askExperience", "applyRule"],
    useAnswer: ["clarify", "linkToTopic", "passToOther"],
    group: ["collectInChat", "miniCase", "compareAnswers"],
  },
  rules: {
    monologueDropEverySec: 5,
    monologueDropAmount: 1,
    answerBonus: 12,
    answerBonusOthers: 1,
    repeatWindowSec: 30,
    repeatAnswerBonus: 4,
    useAnswerBonus: 4,
    groupActionBonus: 3,
    groupActionPauseSec: 20,
    groupActionCooldownSec: 45,
  },
  scoring: { groupWeight: 70, lowestWeight: 30 },
  timedEvents: [
    {
      atSec: 40,
      participantId: "dilnoza",
      text: "Можно я отвечу? У меня как раз был такой случай!",
    },
    { atSec: 110, participantId: "nigora", text: "А если клиент требует ответ прямо сейчас?" },
  ],
  reactions: [
    {
      when: "repeatAnswer",
      participantIds: ["timur"],
      text: "Я ещё над прошлым примером думаю",
    },
    {
      when: "silence",
      afterSec: 45,
      participantIds: ["rustam"],
      text: "Можно пример? Пока не очень понимаю, как это звучит в разговоре.",
    },
  ],
};
