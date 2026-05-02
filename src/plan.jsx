import React, { useState, useEffect, useCallback, useRef } from "react";
import "./plan.css";

const PLANE_WIDTH = 50;
const PLANE_HEIGHT = 40;
const GAME_HEIGHT = 500;
const GAME_WIDTH = 800;
const GRAVITY = 3;
const JUMP = 55;
const OBSTACLE_WIDTH = 60;
const GAP = 150;
const BALLOON_SIZE = 60; // حجم المنطاد

const Plan = () => {
  const [planeTop, setPlaneTop] = useState(250);
  const [isStarted, setIsStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(Number(localStorage.getItem("highScore")) || 0);
  const [rotation, setRotation] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [obstacleLeft, setObstacleLeft] = useState(GAME_WIDTH);
  const [obstacleHeight, setObstacleHeight] = useState(200);
  const [starLeft, setStarLeft] = useState(1200);
  const [starTop, setStarTop] = useState(200);

  // حالة المنطاد الجديد
  const [balloonLeft, setBalloonLeft] = useState(1600); // يبدأ بعيداً قليلاً عن النجوم
  const [balloonTop, setBalloonTop] = useState(100);

  const canScoreRef = useRef(true);
  const scoreRef = useRef(0);

  const resetGame = useCallback(() => {
    setPlaneTop(250);
    setObstacleLeft(GAME_WIDTH);
    setObstacleHeight(Math.floor(Math.random() * (GAME_HEIGHT - GAP - 100)) + 50);
    setStarLeft(1200);
    setBalloonLeft(1600); // إعادة تعيين المنطاد
    setScore(0);
    scoreRef.current = 0;
    setRotation(0);
    setIsGameOver(false);
    canScoreRef.current = true;
  }, []);

  const gameOver = useCallback(() => {
    setIsStarted(false);
    setIsGameOver(true);
    if (scoreRef.current > highScore) {
      setHighScore(scoreRef.current);
      localStorage.setItem("highScore", scoreRef.current);
    }
  }, [highScore]);

  useEffect(() => {
    let gameLoop;
    if (isStarted) {
      gameLoop = setInterval(() => {
        const currentSpeed = 6 + Math.floor(scoreRef.current / 10);

        setPlaneTop((t) => t + GRAVITY);
        setRotation(15);

        setObstacleLeft((l) => {
          if (l <= -OBSTACLE_WIDTH) {
            setObstacleHeight(Math.floor(Math.random() * (GAME_HEIGHT - GAP - 100)) + 50);
            canScoreRef.current = true;
            return GAME_WIDTH;
          }

          if (l < 50 && canScoreRef.current) {
            scoreRef.current += 1;
            setScore(scoreRef.current);
            canScoreRef.current = false;
          }

          return l - currentSpeed;
        });

        setStarLeft((l) => {
          if (l <= -70) {
            setStarTop(Math.floor(Math.random() * (GAME_HEIGHT - 100)) + 20);
            return 1200;
          }
          return l - (currentSpeed + 2);
        });

        // حركة المنطاد
        setBalloonLeft((l) => {
          if (l <= -80) {
            setBalloonTop(Math.floor(Math.random() * (GAME_HEIGHT - 100)) + 50);
            return 1600; // يعود للظهور بعد مسافة
          }
          return l - (currentSpeed - 1); // المنطاد أبطأ قليلاً من المباني
        });

      }, 24);
    }
    return () => clearInterval(gameLoop);
  }, [isStarted]);

  useEffect(() => {
    if (!isStarted) return;

    const hitRoof = planeTop <= 0;
    const hitFloor = planeTop >= GAME_HEIGHT - PLANE_HEIGHT;
    const planeRight = 50 + PLANE_WIDTH;
    const planeLeft = 50;

    const hitObstacle =
      obstacleLeft <= planeRight - 10 &&
      obstacleLeft + OBSTACLE_WIDTH >= planeLeft + 10 &&
      (planeTop <= obstacleHeight || planeTop + PLANE_HEIGHT >= obstacleHeight + GAP);

    const hitStar =
      starLeft <= planeRight &&
      starLeft >= planeLeft - 30 &&
      planeTop >= starTop - PLANE_HEIGHT &&
      planeTop <= starTop + 30;

    // كشف الاصطدام بالمنطاد
    const hitBalloon = 
      balloonLeft <= planeRight - 10 &&
      balloonLeft + BALLOON_SIZE >= planeLeft + 10 &&
      planeTop <= balloonTop + BALLOON_SIZE - 10 &&
      planeTop + PLANE_HEIGHT >= balloonTop + 10;

    if (hitRoof || hitFloor || hitObstacle || hitBalloon) {
      gameOver();
    }

    if (hitStar) {
      scoreRef.current += 5;
      setScore(scoreRef.current);
      setStarLeft(-100);
    }
  }, [planeTop, obstacleLeft, obstacleHeight, starLeft, balloonLeft, balloonTop, isStarted, gameOver]);

  const handleAction = () => {
    if (isGameOver) {
      resetGame();
      setIsStarted(true);
    } else if (!isStarted) {
      setIsStarted(true);
    } else {
      setPlaneTop((t) => Math.max(t - JUMP, 0));
      setRotation(-20);
    }
  };

  return (
    <div
      className={`game-container ${isGameOver ? "shake" : ""}`}
      onClick={handleAction}
      style={{
        background:
          score > 50
            ? "linear-gradient(#000428, #004e92)"
            : score > 20
            ? "linear-gradient(#fda085, #f6d365)"
            : "linear-gradient(#4facfe, #00f2fe)",
        height: GAME_HEIGHT,
        width: "100%",
        maxWidth: "800px",
        position: "relative",
        overflow: "hidden",
        margin: "0 auto",
      }}
    >
      <div className="score-board">
        <strong>Points: {score}</strong>
        <div style={{ fontSize: "14px", color: "#ffeb3b" }}>Best: {highScore}</div>
      </div>
      <div
        className="plane-style"
        style={{
          top: planeTop,
          left: 50,
          position: "absolute",
          transform: `rotate(${rotation}deg)`,
          transition: "transform 0.1s",
          fontSize: "40px",
          zIndex: 10,
        }}
      >
        ✈️
      </div>

      {/* المباني */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: obstacleLeft,
          width: OBSTACLE_WIDTH,
          height: obstacleHeight,
          backgroundColor: "#555",
          borderBottom: "5px solid #333",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: obstacleLeft,
          width: OBSTACLE_WIDTH,
          height: GAME_HEIGHT - obstacleHeight - GAP,
          backgroundColor: "#555",
          borderTop: "5px solid #333",
        }}
      />

      {/* المنطاد الجديد */}
      
<div
  className="balloon-style" // أضف هذا السطر هنا
  style={{
    position: "absolute",
    top: balloonTop,
    left: balloonLeft,
    fontSize: "60px",
    zIndex: 5,
    filter:"hue-rotate(250deg) brightness(1.2) ",
  }}
>
  🚀
</div>

      {/* النجوم */}
      <div
        className="star-style"
        style={{
          top: starTop,
          left: starLeft,
          position: "absolute",
          fontSize: "30px",
          filter: "drop-shadow(0 0 10px gold)",
        }}
      >
        ⭐️
      </div>

      {!isStarted && (
        <div className="start-message" style={{ textAlign: "center", marginTop: "150px" }}>
          <h2>{isGameOver ? "Game Over! 💥" : "Ready to Fly?"}</h2>
          <p>Tap to {isGameOver ? "Restart" : "Start"}</p>
        </div>
      )}
    </div>
  );
};

export default Plan;