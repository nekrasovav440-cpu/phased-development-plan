# Практикум инструктора

Офлайн-тренажёр для будущих онлайн-инструкторов. Работает целиком в браузере: без сервера,
облака и сетевых запросов; данные передаются файлами.

## Запуск

```sh
bun install
bun run dev        # версия методолога, http://localhost:8080
```

Проверки: `bun run typecheck`, `bun run lint`, `bun run test`.

## Офлайн-версии

```sh
bun run build:instructor      # dist/instructor/index.html
bun run build:methodologist   # dist/methodologist/index.html
bun run build                 # веб-версия для предпросмотра + обе офлайн-версии
```

Каждая офлайн-версия — один автономный HTML-файл, открывается двойным кликом (`file://`).
Их собирает отдельная клиентская конфигурация `vite.offline.config.ts` с точкой входа
`src/offline/`; версия задаётся режимом сборки (`--mode`), код редактора в сборку инструктора
не попадает. `bun run build:web` очищает `dist/`, поэтому офлайн-версии собирайте после него.

## Где что менять

- Сценарий (участники, реплики, события, числа правил и веса):
  `src/features/attention-game/scenario/builtin.ts` или админ-панель в версии методолога.
- Формула итогового балла: `computeScore` в `src/features/attention-game/rules/score.ts`.
- Правила изменения шкал: `src/features/attention-game/rules/scales.ts`.
- Формат файлов сценария и отчёта: `src/features/files/`.
