# Subway Surfers Clone

A browser-based clone of the popular mobile game Subway Surfers, built with HTML5 Canvas, CSS, and vanilla JavaScript.

## Features

- **Endless Runner Gameplay**: Run endlessly through subway tracks with increasing difficulty
- **Three Lane System**: Move between three lanes to avoid obstacles
- **Player Controls**:
  - Left/Right Arrow Keys: Switch lanes
  - Up Arrow or Space: Jump over obstacles
  - Down Arrow: Roll under obstacles
- **Obstacles**: Dodge barriers and train cars
- **Collectibles**: Gather coins for bonus points
- **Dynamic Difficulty**: Speed increases over time
- **Score System**: Earn points based on distance traveled and coins collected
- **Animated Graphics**: Smooth animations for player movement and obstacles
- **Responsive UI**: Clean start screen, HUD, and game over screen

## How to Play

1. Open `index.html` in a modern web browser
2. Click "START GAME" to begin
3. Use arrow keys to control the player:
   - **← →**: Move left/right between lanes
   - **↑ / Space**: Jump
   - **↓**: Roll (duck)
4. Avoid obstacles (barriers and trains)
5. Collect coins for bonus points
6. Try to achieve the highest score possible!

## Running the Game

### Method 1: Direct Browser
Simply open the `index.html` file in your web browser (Chrome, Firefox, Safari, Edge).

### Method 2: Local Server
For better performance, serve the files through a local web server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (http-server)
npx http-server

# Using PHP
php -S localhost:8000
```

Then navigate to `http://localhost:8000` in your browser.

## Game Mechanics

### Scoring
- **Distance**: Points are awarded continuously based on distance traveled
- **Coins**: Each coin collected adds 10 bonus points
- **Speed Multiplier**: The game speed increases over time, making it progressively harder

### Controls
- Player starts in the middle lane
- Smooth lane transitions with easing animation
- Jump allows you to leap over low obstacles
- Roll allows you to duck under high obstacles
- Cannot jump while rolling and vice versa

### Collision Detection
- Accurate hitbox detection for player and obstacles
- Slightly reduced hitboxes for better gameplay feel
- Game ends immediately upon collision

## File Structure

```
/
├── index.html      # Main HTML file with game structure
├── styles.css      # All styling and UI design
├── game.js         # Complete game logic and mechanics
└── README.md       # This file
```

## Technical Details

- **Canvas Size**: 800x600 pixels
- **Frame Rate**: 60 FPS (using requestAnimationFrame)
- **Physics**: Custom gravity and jump mechanics
- **Rendering**: 2D Canvas API with optimized drawing
- **No Dependencies**: Pure vanilla JavaScript, no external libraries needed

## Customization

You can easily customize the game by modifying the `CONFIG` object in `game.js`:

```javascript
const CONFIG = {
    CANVAS_WIDTH: 800,           // Canvas width
    CANVAS_HEIGHT: 600,          // Canvas height
    LANES: 3,                    // Number of lanes
    INITIAL_SPEED: 5,            // Starting speed
    SPEED_INCREMENT: 0.001,      // Speed increase rate
    MAX_SPEED: 15,               // Maximum speed
    GRAVITY: 0.8,                // Gravity strength
    JUMP_POWER: -15,             // Jump velocity
    OBSTACLE_SPAWN_RATE: 0.02,   // Obstacle frequency
    COIN_SPAWN_RATE: 0.05,       // Coin frequency
    // ... more settings
};
```

## Browser Compatibility

Works in all modern browsers that support:
- HTML5 Canvas
- ES6+ JavaScript
- CSS3

Tested on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Future Enhancements

Possible features to add:
- Sound effects and background music
- Power-ups (magnets, jetpacks, hoverboards)
- Multiple character skins
- Local high score storage
- Mobile touch controls
- More obstacle types
- Background scenery variations

## License

This is a educational project created as a clone for learning purposes.

## Credits

Inspired by the original Subway Surfers game by Kiloo and SYBO Games.
