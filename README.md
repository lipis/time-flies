## Time Flies

> Use it for birthdays, anniversaries, deadlines, or any other important date in your life.

### [time-flies.lipis.dev](https://time-flies.lipis.dev)

A nice countdown (or count up) timer that shows everything in

- seconds
- minutes
- hours
- days
- weeks
- months
- years

Type a date on the home page and it counts along as you type, or build the link yourself. Every timer is just a URL, so it can be bookmarked and shared. Timers that count up also list the next round numbers, like 17,000 days or 2,400 weeks.

Pick a theme and it stays in the link. The story and the link preview match it.

It speaks English and Greek. The Greek pages start with `/el`, like [time-flies.lipis.dev/el](https://time-flies.lipis.dev/el), and the texts are in [`locales`](locales).

**Story** turns the current moment of a timer into a 1080×1920 image, ready to share to Instagram or save.

## Usage

### URL parameters:

- `d` - date in the format `YYYY-MM-DD`
- `utc` - UTC time in the format `HH:MM`
- `l` - label
- `t` - theme: `matrix`, `terminal`, `launch` or `summer`

### Examples:

- [time-flies.lipis.dev/?d=1982-07-08&utc=12:00&l=Lipis's Life](https://time-flies.lipis.dev/?d=1982-07-08&utc=12:00&l=Lipis%27s%20Life)
- [time-flies.lipis.dev/?d=2030-01-01](https://time-flies.lipis.dev/?d=2030-01-01)
- [time-flies.lipis.dev/?d=2038-01-19&utc=03:14&l=Year 2038 bug&t=matrix](https://time-flies.lipis.dev/?d=2038-01-19&utc=03:14&l=Year%202038%20bug&t=matrix)
- [time-flies.lipis.dev/el?d=2004-07-04&utc=20:35&l=Euro 2004](https://time-flies.lipis.dev/el?d=2004-07-04&utc=20:35&l=Euro%202004)
- [time-flies.lipis.dev/?d=2024-01-01](https://time-flies.lipis.dev/?d=2024-01-01)
- [time-flies.lipis.dev/?d=2024-07-07&utc=09:00&l=Armenistis](https://time-flies.lipis.dev/?d=2024-07-07&utc=09:00&l=Armenistis)
- [time-flies.lipis.dev/?d=2021-02-18&utc=20:55&l=Perseverance](https://time-flies.lipis.dev/?d=2021-02-18&utc=20:55&l=Perseverance)

## Development

- NextJS
- TypeScript
- TailwindCSS

## Installation

```bash
yarn
```

## Running the app

```bash
yarn dev
```

## Checking and building

```bash
yarn lint
yarn build
```

Made by [Lipis](https://lipis.dev)
