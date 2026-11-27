## Запуск

Нужны Git и Node.js 22.12+ или 24 LTS. Выполняйте команды из корня проекта.

### Первый запуск

```sh
npm ci
git clone --depth 1 --branch build https://github.com/Arsen4ik/apple-store-backend.git backend
npm ci --prefix backend
cd backend
npm exec -- prisma generate
cd ..
```

Если папка `backend/` уже есть, пропустите `git clone`.

### Терминал 1

```sh
npm run backend
```

### Терминал 2

```sh
npm run dev:angular
```

[Открыть магазин](http://localhost:4200/)
