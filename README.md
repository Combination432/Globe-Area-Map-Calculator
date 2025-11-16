# Globe Area Map Calculator

An interactive 3D globe application that allows users to draw shapes (polygons, circles, and squares) on the Earth's surface and calculate their exact geographic area.

![Globe Area Map Calculator](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## Features

- **Interactive 3D Globe**: Fully rotatable and zoomable Earth visualization
- **Multiple Drawing Tools**:
  - **Freehand Polygon**: Click to place points and create custom shapes
  - **Resizable Circles**: Click and drag to create circular regions
  - **Resizable Squares**: Click and drag to create square regions
- **Accurate Area Calculations**: Uses spherical geometry to calculate real surface areas
- **Real-time Visualization**: See your shapes rendered on the globe surface
- **Multiple Units**: Display areas in both km² and mi²
- **User-friendly Interface**: Clean, modern UI with intuitive controls

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Globe-Area-Map-Calculator
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open your browser and navigate to:
```
http://localhost:8080
```

## Usage

### Navigation

- **Rotate Globe**: Click and drag on the globe
- **Zoom**: Use mouse wheel to zoom in/out
- **Auto-rotate**: Enable the "Auto Rotate" checkbox for continuous rotation

### Drawing Shapes

#### Polygon Tool
1. Click the "Polygon" button in the toolbar
2. Click on the globe to place points
3. Double-click to finish the polygon
4. The area will be calculated and displayed

#### Circle Tool
1. Click the "Circle" button in the toolbar
2. Click on the globe to set the center point
3. Drag to adjust the radius
4. Release to finish the circle
5. The area will be calculated and displayed

#### Square Tool
1. Click the "Square" button in the toolbar
2. Click on the globe to set the center point
3. Drag to adjust the size
4. Release to finish the square
5. The area will be calculated and displayed

### Managing Shapes

- **Clear All**: Remove all shapes from the globe
- **Delete Last**: Remove the most recently drawn shape
- **Shape List**: View all drawn shapes with their calculated areas

### View Options

- **Show Grid**: Toggle the reference grid on/off
- **Auto Rotate**: Enable/disable automatic globe rotation

## How It Works

### Area Calculation

The application uses spherical geometry to calculate accurate surface areas:

- **Polygons**: Uses the spherical excess formula, which accounts for the curvature of the Earth
- **Circles**: Uses the spherical cap area formula: `A = 2πR²(1 - cos(θ))`
- **Squares**: Approximates using adjusted planar calculations with spherical corrections

All calculations use the Earth's mean radius of 6,371 km.

### Technology Stack

- **Three.js**: 3D rendering and visualization
- **Vanilla JavaScript**: No framework dependencies
- **HTML5 Canvas**: High-performance rendering
- **Modern CSS**: Responsive, gradient-based design

## Project Structure

```
Globe-Area-Map-Calculator/
├── index.html          # Main HTML file
├── styles.css          # Styling and layout
├── app.js              # Main application logic
├── package.json        # Dependencies and scripts
└── README.md           # This file
```

## Technical Details

### Coordinate System

The application converts between:
- **3D Cartesian coordinates** (for Three.js rendering)
- **Spherical coordinates** (lat/lon for geographic calculations)
- **Screen coordinates** (for user interaction)

### Rendering

- Uses Three.js WebGL renderer for hardware-accelerated 3D graphics
- Sphere geometry with custom Earth texture
- Dynamic shape rendering with transparency and anti-aliasing
- Starfield background for visual depth

### Performance

- Optimized raycasting for accurate point selection
- Efficient shape rendering with minimal polygons
- Smooth 60 FPS animation loop
- Responsive design that adapts to window size

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Requires WebGL support.

## Future Enhancements

Potential features for future versions:
- [ ] Save/load shapes
- [ ] Export shapes as GeoJSON
- [ ] Real country/region overlays
- [ ] Distance measurement tool
- [ ] Custom color picker for shapes
- [ ] Undo/redo functionality
- [ ] Shape editing capabilities
- [ ] Mobile touch support

## License

MIT License - feel free to use this project for any purpose.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Credits

- Earth radius and geographic calculations based on WGS84 ellipsoid
- Built with Three.js
- Inspired by geographic information systems (GIS) tools

## Troubleshooting

### The globe doesn't appear
- Check browser console for errors
- Ensure WebGL is enabled in your browser
- Try a different browser

### Area calculations seem off
- Areas are calculated for the Earth's surface as a perfect sphere
- Real Earth is an oblate spheroid, so calculations are approximations
- Accuracy is within 1% for most use cases

### Performance issues
- Close other browser tabs
- Reduce the number of shapes on the globe
- Try disabling anti-aliasing by modifying the renderer settings

## Support

For issues and questions, please open an issue on the GitHub repository.
