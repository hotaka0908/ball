// バスケットボール作戦盤 - メインアプリケーション

class BasketballTacticsBoard {
    constructor() {
        // Canvas要素
        this.courtCanvas = document.getElementById('courtCanvas');
        this.drawingCanvas = document.getElementById('drawingCanvas');
        this.courtCtx = this.courtCanvas.getContext('2d');
        this.drawingCtx = this.drawingCanvas.getContext('2d');
        this.playersContainer = document.getElementById('playersContainer');

        // 状態管理
        this.players = [];
        this.isDrawing = false;
        this.currentColor = '#2196F3';
        this.lastX = 0;
        this.lastY = 0;

        // 初期化
        this.init();
    }

    init() {
        this.setupCanvasSize();
        this.drawCourt();
        this.setupEventListeners();
        this.createInitialPlayers();

        // ウィンドウリサイズ時の処理
        window.addEventListener('resize', () => {
            this.setupCanvasSize();
            this.drawCourt();
            this.updatePlayerPositions();
        });
    }

    setupCanvasSize() {
        const container = this.courtCanvas.parentElement;
        const rect = container.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        // Canvas解像度を設定
        this.courtCanvas.width = rect.width * dpr;
        this.courtCanvas.height = rect.height * dpr;
        this.drawingCanvas.width = rect.width * dpr;
        this.drawingCanvas.height = rect.height * dpr;

        // CSS表示サイズ
        this.courtCanvas.style.width = rect.width + 'px';
        this.courtCanvas.style.height = rect.height + 'px';
        this.drawingCanvas.style.width = rect.width + 'px';
        this.drawingCanvas.style.height = rect.height + 'px';

        // コンテキストのスケール調整
        this.courtCtx.scale(dpr, dpr);
        this.drawingCtx.scale(dpr, dpr);

        // サイズを保存
        this.width = rect.width;
        this.height = rect.height;
    }

    drawCourt() {
        const ctx = this.courtCtx;
        const w = this.width;
        const h = this.height;

        // コートの背景（木目調）
        ctx.fillStyle = '#d2691e';
        ctx.fillRect(0, 0, w, h);

        // コートのラインスタイル
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.fillStyle = 'white';

        // ハーフコートの寸法（実際のコート比率に基づく）
        const courtMargin = 30;
        const courtWidth = w - courtMargin * 2;
        const courtHeight = h - courtMargin * 2;

        // コートの外枠
        ctx.strokeRect(courtMargin, courtMargin, courtWidth, courtHeight);

        // センターライン（ハーフコート上部）
        ctx.beginPath();
        ctx.moveTo(courtMargin, courtMargin);
        ctx.lineTo(courtMargin + courtWidth, courtMargin);
        ctx.stroke();

        // ペイントエリア（キー/ペイント）
        const keyWidth = courtWidth * 0.32;
        const keyHeight = courtHeight * 0.35;
        const keyX = (w - keyWidth) / 2;
        const keyY = h - courtMargin - keyHeight;

        ctx.strokeRect(keyX, keyY, keyWidth, keyHeight);

        // フリースローサークル
        const circleRadius = keyWidth / 2;
        const circleY = keyY;

        // 上半分（実線）
        ctx.beginPath();
        ctx.arc(w / 2, circleY, circleRadius, Math.PI, 0, false);
        ctx.stroke();

        // 下半分（破線）
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.arc(w / 2, circleY, circleRadius, 0, Math.PI, false);
        ctx.stroke();
        ctx.setLineDash([]);

        // リストリクテッドエリア（台形）- 省略してシンプルなキーに

        // 3ポイントライン
        const threePointRadius = courtWidth * 0.38;
        const basketY = h - courtMargin;
        const threePointSideLength = courtHeight * 0.22;

        // 3ポイントライン（円弧部分）
        ctx.beginPath();
        const startAngle = Math.asin((courtHeight - threePointSideLength - courtMargin) / threePointRadius);
        ctx.arc(w / 2, basketY, threePointRadius, -Math.PI + startAngle, -startAngle, false);
        ctx.stroke();

        // 3ポイントライン（サイドの直線部分）
        const sideLineX1 = w / 2 - threePointRadius * Math.cos(startAngle);
        const sideLineX2 = w / 2 + threePointRadius * Math.cos(startAngle);
        const sideLineY = h - courtMargin - threePointSideLength;

        ctx.beginPath();
        ctx.moveTo(courtMargin, basketY);
        ctx.lineTo(courtMargin, sideLineY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(w - courtMargin, basketY);
        ctx.lineTo(w - courtMargin, sideLineY);
        ctx.stroke();

        // バスケット（ゴール）
        const basketWidth = 30;
        const basketX = (w - basketWidth) / 2;

        // バックボード
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(w / 2 - 30, basketY - 8);
        ctx.lineTo(w / 2 + 30, basketY - 8);
        ctx.stroke();

        // リング
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ff6600';
        ctx.beginPath();
        ctx.arc(w / 2, basketY - 20, 12, 0, Math.PI * 2);
        ctx.stroke();

        // リングをバックボードに繋ぐ
        ctx.beginPath();
        ctx.moveTo(w / 2, basketY - 8);
        ctx.lineTo(w / 2, basketY - 8);
        ctx.stroke();

        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;

        // センターサークル（ハーフ）
        const centerCircleRadius = courtWidth * 0.12;
        ctx.beginPath();
        ctx.arc(w / 2, courtMargin, centerCircleRadius, 0, Math.PI, false);
        ctx.stroke();
    }

    createInitialPlayers() {
        // 初期位置（ハーフコートのオフェンス陣形）
        const positions = [
            { x: 0.5, y: 0.25 },  // 1: ポイントガード
            { x: 0.25, y: 0.35 }, // 2: シューティングガード
            { x: 0.75, y: 0.35 }, // 3: スモールフォワード
            { x: 0.3, y: 0.55 },  // 4: パワーフォワード
            { x: 0.7, y: 0.55 },  // 5: センター
        ];

        positions.forEach((pos, index) => {
            this.createPlayer(index + 1, pos.x * this.width, pos.y * this.height, 'offense');
        });
    }

    createPlayer(number, x, y, team = 'offense') {
        const player = document.createElement('div');
        player.className = `player team-${team}`;
        player.textContent = number;
        player.dataset.number = number;
        player.dataset.team = team;
        player.style.left = x + 'px';
        player.style.top = y + 'px';

        // ドラッグ機能
        this.setupPlayerDrag(player);

        this.playersContainer.appendChild(player);
        this.players.push({
            element: player,
            number: number,
            team: team,
            x: x / this.width,
            y: y / this.height
        });
    }

    setupPlayerDrag(player) {
        let isDragging = false;
        let startX, startY;

        const onStart = (e) => {
            e.preventDefault();
            isDragging = true;
            player.classList.add('dragging');

            const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
            const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;

            startX = clientX - player.offsetLeft;
            startY = clientY - player.offsetTop;
        };

        const onMove = (e) => {
            if (!isDragging) return;
            e.preventDefault();

            const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
            const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;

            const rect = this.playersContainer.getBoundingClientRect();
            let newX = clientX - rect.left;
            let newY = clientY - rect.top;

            // 境界チェック
            newX = Math.max(20, Math.min(this.width - 20, newX));
            newY = Math.max(20, Math.min(this.height - 20, newY));

            player.style.left = newX + 'px';
            player.style.top = newY + 'px';

            // プレイヤーデータを更新
            const playerData = this.players.find(p => p.element === player);
            if (playerData) {
                playerData.x = newX / this.width;
                playerData.y = newY / this.height;
            }
        };

        const onEnd = () => {
            isDragging = false;
            player.classList.remove('dragging');
        };

        // マウスイベント
        player.addEventListener('mousedown', onStart);
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onEnd);

        // タッチイベント
        player.addEventListener('touchstart', onStart, { passive: false });
        document.addEventListener('touchmove', onMove, { passive: false });
        document.addEventListener('touchend', onEnd);
    }

    updatePlayerPositions() {
        this.players.forEach(player => {
            player.element.style.left = (player.x * this.width) + 'px';
            player.element.style.top = (player.y * this.height) + 'px';
        });
    }

    setupEventListeners() {
        // 描画色の選択
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentColor = btn.dataset.color;
            });
        });

        // 選手追加ボタン
        document.querySelectorAll('.player-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const number = parseInt(btn.dataset.player);
                // 中央付近にランダムに配置
                const x = this.width * (0.3 + Math.random() * 0.4);
                const y = this.height * (0.3 + Math.random() * 0.4);
                this.createPlayer(number, x, y, 'defense');
            });
        });

        // 描画クリアボタン
        document.getElementById('clearDrawing').addEventListener('click', () => {
            this.clearDrawing();
        });

        // 全てリセットボタン
        document.getElementById('resetAll').addEventListener('click', () => {
            this.resetAll();
        });

        // 描画イベント（Canvas上で描画）
        this.setupDrawingEvents();
    }

    setupDrawingEvents() {
        const canvas = this.drawingCanvas;

        const getPos = (e) => {
            const rect = canvas.getBoundingClientRect();
            const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
            const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
            return {
                x: clientX - rect.left,
                y: clientY - rect.top
            };
        };

        const startDrawing = (e) => {
            // プレイヤー上でのドラッグ開始の場合は描画しない
            if (e.target.classList.contains('player')) return;

            this.isDrawing = true;
            const pos = getPos(e);
            this.lastX = pos.x;
            this.lastY = pos.y;
        };

        const draw = (e) => {
            if (!this.isDrawing) return;
            e.preventDefault();

            const pos = getPos(e);
            const ctx = this.drawingCtx;

            ctx.beginPath();
            ctx.moveTo(this.lastX, this.lastY);
            ctx.lineTo(pos.x, pos.y);
            ctx.strokeStyle = this.currentColor;
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();

            this.lastX = pos.x;
            this.lastY = pos.y;
        };

        const stopDrawing = () => {
            this.isDrawing = false;
        };

        // マウスイベント
        canvas.addEventListener('mousedown', startDrawing);
        canvas.addEventListener('mousemove', draw);
        canvas.addEventListener('mouseup', stopDrawing);
        canvas.addEventListener('mouseout', stopDrawing);

        // タッチイベント
        canvas.addEventListener('touchstart', startDrawing, { passive: false });
        canvas.addEventListener('touchmove', draw, { passive: false });
        canvas.addEventListener('touchend', stopDrawing);
    }

    clearDrawing() {
        const dpr = window.devicePixelRatio || 1;
        this.drawingCtx.clearRect(0, 0, this.width * dpr, this.height * dpr);
    }

    resetAll() {
        // 描画をクリア
        this.clearDrawing();

        // プレイヤーをクリア
        this.players.forEach(player => {
            player.element.remove();
        });
        this.players = [];

        // 初期プレイヤーを再配置
        this.createInitialPlayers();
    }
}

// アプリケーション起動
document.addEventListener('DOMContentLoaded', () => {
    new BasketballTacticsBoard();
});
