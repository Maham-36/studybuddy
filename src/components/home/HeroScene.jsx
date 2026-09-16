import { motion } from 'motion/react';

function HeroScene() {
  return (
    <motion.div
      className="hero-scene"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1 }}
    >
      <div className="scene-sky">
        <span className="star star-one" />
        <span className="star star-two" />
        <span className="star star-three" />
        <span className="star star-four" />

        <div className="moon" />
      </div>

      <div className="window-glow" />

      <div className="scene-window">
        <div className="window-pane vertical" />
        <div className="window-pane horizontal" />
      </div>

      <div className="scene-desk">
        <div className="desk-lamp">
          <div className="lamp-glow" />
          <div className="lamp-shade" />
          <div className="lamp-neck" />
          <div className="lamp-base" />
        </div>

        <div className="laptop">
          <div className="laptop-screen">
            <div className="screen-glow" />
          </div>
          <div className="laptop-base" />
        </div>

        <div className="coffee">
          <div className="coffee-steam steam-one" />
          <div className="coffee-steam steam-two" />
          <div className="coffee-cup" />
        </div>

        <div className="book book-one" />
        <div className="book book-two" />

        <div className="plant">
          <div className="leaf leaf-one" />
          <div className="leaf leaf-two" />
          <div className="leaf leaf-three" />
          <div className="plant-pot" />
        </div>
      </div>

      <div className="scene-caption">
        <span>Tonight's little corner</span>
        <strong>Quiet Night Study</strong>
      </div>
    </motion.div>
  );
}

export default HeroScene;