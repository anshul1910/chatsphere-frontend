# ChatSphere

A real-time chat app with direct messages, group chats, typing indicators, online presence and read receipts. This is the **frontend**.

Backend repo: https://github.com/anshul1910/chatsphere-backend

![Chat, light theme](docs/chat-light.png)

<table>
  <tr>
    <td><img src="docs/chat-dark.png" alt="Chat, dark theme" /></td>
    <td><img src="docs/login.png" alt="Login page" /></td>
  </tr>
</table>

<p>
  <img src="docs/mobile-list.png" alt="Chat list on mobile" width="260" />
  <img src="docs/mobile-chat.png" alt="Conversation on mobile" width="260" />
</p>

## Features

- Sign up and log in; the session survives a page refresh
- Direct messages and group chats
- Messages arrive instantly over Socket.io
- Typing indicators, online/offline presence and read receipts
- Unread chats are bold with a badge showing the count, plus the time of the last message
- Messages are grouped by sender with day dividers, and a hover button copies a message
- A conversation info panel shows who is in the chat and who is online
- Search your chats, find people, create groups, edit your profile and upload an avatar
- Light and dark theme, remembered between visits
- Responsive: on phones the chat list and the conversation swap places, the info panel becomes a slide-over and dialogs become bottom sheets
- Reconnect banner when the connection drops, and a recovery screen if the app crashes

## Tech stack

React 19, Vite, TypeScript (strict), Tailwind CSS v4, React Router, Axios, socket.io-client. State is plain `useState` and React Context, with no state library. The login background is the Aurora component from [React Bits](https://reactbits.dev), loaded only on desktop.

## How it works

- **One Context per feature.** Auth, rooms, presence, socket and theme each have a Provider and a hook, for example `useAuth` and `useRooms`.
- **Optimistic sending.** A message shows up as soon as you press send, using a temporary id. It is swapped for the saved message when the server replies, or marked as failed.
- **Sockets only listen.** Messages are sent with REST. The socket receives `message:new`, `messages:read`, `typing:*` and `presence:*` and updates the right piece of state.
- **Reconnects are handled.** When the socket reconnects, the app refetches the chat list and open conversation, so nothing sent while offline is missing.
- **Cursor pagination.** The newest messages load first, and "Load older" fetches the next page.
- **Theme tokens.** Colours are CSS variables mapped to Tailwind classes, so light, dark and the plum sidebar share the same components. Type is Instrument Sans with Instrument Serif for headlines.

## Getting started

Requirements: Node 22+ and the [backend](https://github.com/anshul1910/chatsphere-backend) running locally.

```bash
git clone https://github.com/anshul1910/chatsphere-frontend.git
cd chatsphere-frontend
npm install
cp .env.example .env     # set VITE_API_URL
npm run dev              # http://localhost:5173
```

### Environment variables

| Variable       | Description                                                                                |
| -------------- | ------------------------------------------------------------------------------------------ |
| `VITE_API_URL` | Backend API base URL, for example `http://localhost:5000/api`. The socket uses the same host. |

### Scripts

| Command           | What it does                  |
| ----------------- | ----------------------------- |
| `npm run dev`     | Start the dev server          |
| `npm run build`   | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build    |
| `npm run lint`    | Run ESLint                    |

## Project structure

```
src/
  api/          Axios client and one service per feature
  components/   UI, grouped by feature (auth, chat, rooms, users, common)
  context/      Providers: auth, rooms, presence, socket, theme
  hooks/        useAuth, useRooms, useMessages, useTyping, usePresence ...
  pages/        Login, register, home, not found
  types/        Shared TypeScript types
  utils/        Small helpers
```

## Deployment

This is a static site. Run `npm run build`, host the `dist/` folder on any static host, and set `VITE_API_URL` to the deployed backend before building. Single-page routing needs a rewrite of all paths to `index.html`. On the backend, set `CLIENT_URL` to this site's URL.

## Author

Anshul Dhiman
