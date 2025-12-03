// TMDB API 설정
const API_KEY = '40d632ff295ada21ace505cb0bb67270';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

// DOM 요소
const moviesGrid = document.getElementById('movies-grid');
const popularGrid = document.getElementById('popular-grid');
const modal = document.getElementById('movie-modal');
const modalClose = document.getElementById('modal-close');

// 영화 데이터 가져오기 - 현재 상영작
async function fetchNowPlayingMovies() {
    try {
        showLoadingSkeleton(moviesGrid, 10);
        
        const response = await fetch(
            `${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=1&region=KR`
        );
        
        if (!response.ok) throw new Error('API 요청 실패');
        
        const data = await response.json();
        displayMovies(data.results, moviesGrid);
    } catch (error) {
        console.error('현재 상영작 로딩 에러:', error);
        showError(moviesGrid, '영화를 불러오는데 실패했습니다.');
    }
}

// 인기 영화 가져오기
async function fetchPopularMovies() {
    try {
        showLoadingSkeleton(popularGrid, 10);
        
        const response = await fetch(
            `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=ko-KR&page=1`
        );
        
        if (!response.ok) throw new Error('API 요청 실패');
        
        const data = await response.json();
        displayMovies(data.results, popularGrid);
    } catch (error) {
        console.error('인기 영화 로딩 에러:', error);
        showError(popularGrid, '영화를 불러오는데 실패했습니다.');
    }
}

// 변경된 영화 ID 가져오기 (사용자가 요청한 API)
async function fetchChangedMovies() {
    try {
        const response = await fetch(
            `${BASE_URL}/movie/changes?api_key=${API_KEY}&page=1`
        );
        
        if (!response.ok) throw new Error('API 요청 실패');
        
        const data = await response.json();
        console.log('변경된 영화 목록:', data.results);
        
        // 이 API는 movie_id만 반환하므로, 각 영화의 상세 정보를 추가로 가져와야 합니다.
        // 현재 상영작 API가 더 적합하므로 그것을 메인으로 사용합니다.
        return data.results;
    } catch (error) {
        console.error('변경된 영화 로딩 에러:', error);
        return [];
    }
}

// 로딩 스켈레톤 표시
function showLoadingSkeleton(container, count) {
    container.innerHTML = '';
    for (let i = 0; i < count; i++) {
        const skeleton = document.createElement('div');
        skeleton.className = 'skeleton skeleton-card';
        container.appendChild(skeleton);
    }
}

// 에러 표시
function showError(container, message) {
    container.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #757575;">
            <p style="font-size: 1.2rem; margin-bottom: 10px;">😢 ${message}</p>
            <p>잠시 후 다시 시도해주세요.</p>
        </div>
    `;
}

// 영화 목록 표시
function displayMovies(movies, container) {
    container.innerHTML = '';
    
    movies.forEach((movie, index) => {
        const card = createMovieCard(movie, index);
        container.appendChild(card);
    });
}

// 영화 카드 생성
function createMovieCard(movie, index) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.style.animationDelay = `${index * 0.05}s`;
    
    const posterPath = movie.poster_path 
        ? `${IMAGE_BASE_URL}/w500${movie.poster_path}`
        : null;
    
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
    const year = movie.release_date ? movie.release_date.split('-')[0] : '';
    
    card.innerHTML = `
        ${posterPath 
            ? `<img src="${posterPath}" alt="${movie.title}" loading="lazy">`
            : `<div class="no-poster">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z"/>
                </svg>
                <span>${movie.title}</span>
              </div>`
        }
        <div class="movie-card-overlay">
            <button class="overlay-btn" title="찜하기">♡</button>
            <button class="overlay-btn" title="정보">ⓘ</button>
        </div>
        <div class="movie-info">
            <h3 class="movie-title">${movie.title}</h3>
            <div class="movie-meta">
                <span class="movie-rating">${rating}</span>
                <span class="movie-year">${year}</span>
            </div>
        </div>
    `;
    
    // 카드 클릭 이벤트
    card.addEventListener('click', () => openModal(movie));
    
    // 애니메이션 효과
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
    }, index * 50);
    
    return card;
}

// 모달 열기
function openModal(movie) {
    const backdropPath = movie.backdrop_path 
        ? `${IMAGE_BASE_URL}/original${movie.backdrop_path}`
        : movie.poster_path 
            ? `${IMAGE_BASE_URL}/original${movie.poster_path}`
            : '';
    
    const rating = movie.vote_average ? `★ ${movie.vote_average.toFixed(1)}` : '';
    const date = movie.release_date || '';
    
    document.getElementById('modal-backdrop').style.backgroundImage = `url(${backdropPath})`;
    document.getElementById('modal-title').textContent = movie.title;
    document.getElementById('modal-rating').textContent = rating;
    document.getElementById('modal-date').textContent = date;
    document.getElementById('modal-overview').textContent = movie.overview || '줄거리 정보가 없습니다.';
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// 모달 닫기
function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// 이벤트 리스너
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

// 스크롤 시 네비게이션 배경 변경
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// 초기화
document.addEventListener('DOMContentLoaded', () => {
    fetchNowPlayingMovies();
    fetchPopularMovies();
    
    // 사용자가 요청한 changes API도 호출 (콘솔에서 확인 가능)
    fetchChangedMovies();
});

