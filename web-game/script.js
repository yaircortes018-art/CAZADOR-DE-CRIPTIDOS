const enterButton = document.getElementById('enter-button');
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const searchButton = document.getElementById('search-button');
const collectionButton = document.getElementById('collection-button');

enterButton.addEventListener('click', () => {
    startScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
});

searchButton.addEventListener('click', () => {
    alert('Buscando un críptido...');
});

collectionButton.addEventListener('click', () => {
    alert('Abriendo tu colección.');
});
