
# 🎄 25 Days of Christmas — Advent Calendar

A little Christmas surprise, one day at a time.

**25 Days of Christmas** is a festive digital Advent Calendar designed to make the countdown to Christmas more magical. From December 1 to December 25, each day reveals a unique Christmas-themed artwork, a thoughtful quote, and a special festive experience.

Every day has its own personality, design, atmosphere, and message — making each visit a new discovery.

## ✨ The Experience

The calendar contains 25 numbered days, each representing a day in December leading up to Christmas.

- **One surprise every day:** Each date unlocks its own unique Christmas experience.
- **Beautiful daily artwork:** Discover a different festive visual design every day.
- **Special daily quotes:** Enjoy original Christmas messages, reflections, and uplifting words.
- **A festive atmosphere:** Snowfall, glowing lights, Christmas decorations, and subtle animations bring the calendar to life.
- **A personal experience:** Each day is designed to feel like opening a little Christmas gift.

## 🎁 How It Works

1. Open the calendar.
2. Explore the 25 Christmas dates.
3. Select any date that has already unlocked.
4. Enjoy that day's artwork and special quote.
5. Return whenever you like to discover another surprise.

### Daily Unlocking

- December 1–25: Each day unlocks on its corresponding calendar date.
- Previous days remain accessible after unlocking.
- Future days stay locked until their date arrives.
- From December 26 onward, all 25 days remain available.

Unlocking follows the visitor's local calendar date.

## 🎨 Designed for Christmas

The experience combines festive visuals with a simple, welcoming interface.

Expect:
- Christmas-inspired colours and typography.
- Unique visual compositions for each day.
- Snow and decorative animations.
- Special visual treatment for Christmas Day.
- Responsive layouts for phones, tablets, and desktops.
- Smooth transitions and interactive details.

## 📱 Installable Experience

The calendar is designed as a Progressive Web App (PWA).

Where supported, visitors can install it on their devices and access its essential features more conveniently.

Offline availability depends on which resources have been cached. Future dates remain locked until their actual unlock dates, even when offline.

## 🗂️ Project Structure

```text
/
├── index.html
├── view.html
├── manifest.json
├── sw.js
├── js/
│   ├── calendar.js
│   └── view.js
└── data/
    └── days.js
```

| File | Purpose |
|---|---|
| `index.html` | Main Advent Calendar page |
| `view.html` | Individual daily experience |
| `manifest.json` | PWA installation information |
| `sw.js` | Service worker and offline caching |
| `js/calendar.js` | Calendar interactions and date unlocking |
| `js/view.js` | Daily experience and navigation |
| `data/days.js` | Content for all 25 days |

## 🚀 Getting Started

1. Clone or download the project.
2. Place the files in the structure shown above.
3. Configure your hosting provider to serve `index.html` at `/` and `view.html` at `/view`.
4. Ensure `/view` supports query parameters such as `/view?day=1`.
5. Deploy the project using a static hosting provider.

The calendar can run without a traditional backend.

## 🎄 Our Christmas Promise

Every day brings something different.

A new design.  
A new message.  
A little more Christmas magic.

Whether you visit for a beautiful illustration, an inspiring quote, or simply the feeling of Christmas, there's always something waiting behind the next unlocked date.

**25 days. 25 surprises. One Christmas celebration.**

Merry Christmas! ❤️
