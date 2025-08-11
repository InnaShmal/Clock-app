const quoteTextElement = document.querySelector('.quote-text');
const authorTextElement = document.querySelector('.author-text');
const refreshBtn = document.querySelector('.refresh-btn');
const clock = document.querySelector('.time');
const city = document.querySelector('#location');
const find = document.querySelector('#findMe');
const timeZoneShort = document.querySelector('.timezone');
const greeting = document.querySelector('.greeting-text');
const time = document.querySelector('.time');
const root = document.documentElement;
const toggleBtn = document.getElementById('toggle-info');
const quoteSection = document.querySelector('#quote-section');
const expandSection = document.querySelector('.expand-section');
const expandTimeZone = document.querySelector('#expanded-timezone');
const dayOfTheYear = document.querySelector('#dayOfTheYear');
const dayOfTheWeek = document.querySelector('#dayOfTheWeek');
const weekNumber = document.querySelector('#weekNumber');
const weekDays = [
    '',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
];
async function fetchQuote() {
    try {
        const response = await fetch('https://dummyjson.com/quotes/random');
        const data = await response.json();

        quoteTextElement.textContent = `"${data.quote}"`;
        authorTextElement.textContent = data.author || 'Unknown';
    } catch (error) {
        quoteTextElement.textContent = 'Failed to load quote.';
        authorTextElement.textContent = '';
        console.error(error);
    }
}

fetchQuote();
refreshBtn.addEventListener('click', fetchQuote);

function getISOWeekNumber({ year, month, day }) {
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + 4 - (date.getDay() || 7));
    const yearStart = new Date(date.getFullYear(), 0, 1);
    const diffDays = (date - yearStart) / 86400000;
    return Math.ceil((diffDays + 1) / 7);
}

function geoFindMe() {
    async function success(position) {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
        );
        const data = await res.json();
        const cityName =
            data.city || data.locality || data.principalSubdivision;
        city.textContent = `IN ${cityName.toUpperCase()}`;

        const timeResponse = await fetch(
            `https://timeapi.io/api/time/current/coordinate?latitude=${latitude}&longitude=${longitude}`
        );
        const timeLoad = await timeResponse.json();
        const hour = timeLoad.hour;
        const numberOfTheDayYear = dayOfYear(new Date(timeLoad.dateTime));
        const greetingText = document.querySelector('.greeting-text');
        dayOfTheYear.innerText = `${numberOfTheDayYear}`;
        dayOfTheWeek.innerText = weekDays.indexOf(timeLoad.dayOfWeek);
        expandTimeZone.innerHTML = timeLoad.timeZone;
        weekNumber.innerHTML = getISOWeekNumber(timeLoad);

        if (hour >= 5 && hour < 12) {
            greetingText.textContent = "Good morning";
        } else if (hour >= 12 && hour < 18) {
            greetingText.textContent = "Good afternoon";
        } else {
            greetingText.textContent = "Good evening";
        }

        root.style.setProperty(
            '--background',
            `url('./starter-code/assets/desktop/bg-image-${
                hour >= 6 && hour < 18 ? 'daytime' : 'nighttime'
            }.jpg')`
        );

        root.style.setProperty(
            '--expand-background',
            hour >= 6 && hour < 18
                ? 'rgba(255, 255, 255, 0.75)'
                : 'rgba(0, 0, 0, 0.85)'
        );

        root.style.setProperty(
            '--expand-colour',
            hour >= 6 && hour < 18
                ? '#000000'
                : '#FFFFFF '
        );

        time.textContent = `${timeLoad.hour
            .toString()
            ?.padStart?.(2, 0)}:${timeLoad.minute
            .toString()
            ?.padStart?.(2, 0)}`;
        const dataUTC = new Date(
            Date.UTC(
                timeLoad.year,
                timeLoad.month - 1,
                timeLoad.day,
                timeLoad.hour,
                timeLoad.minute,
                timeLoad.seconds
            )
        );

        const timeFormatter = new Intl.DateTimeFormat('en-GB', {
            timeZone: timeLoad.timeZone,
            timeZoneName: 'short',
        });

        const timeZoneString = timeFormatter.format(dataUTC);
        timeZoneShort.textContent = timeZoneString.split(' ').pop();
    }

    function error() {
        city.textContent = 'Невозможно получить ваше местоположение';
    }

    if (!navigator.geolocation) {
        city.textContent = 'Geocity не поддерживается вашим браузером';
    } else {
        city.textContent = 'Определение местоположения…';
        navigator.geolocation.getCurrentPosition(success, error);
    }
}
geoFindMe();

if (toggleBtn && expandSection) {
    toggleBtn.addEventListener('click', () => {
        expandSection.classList.toggle('hidden');
        quoteSection.classList.toggle('hidden');
        toggleBtn.classList.toggle('expanded');

        const label = toggleBtn.querySelector('.toggle-label');
        const icon = toggleBtn.querySelector('img');

        if (expandSection.classList.contains('hidden')) {
            label.textContent = 'MORE';
            icon.style.transform = 'rotate(0deg)';
        } else {
            label.textContent = 'LESS';
            icon.style.transform = 'rotate(180deg)';
        }
    });
} else {
    console.error('toggleBtn or expandSection not found');
}

function dayOfYear(date) {
    return Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);
}
