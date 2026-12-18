'use client';
import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Image from 'next/image';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { cn } from '@/lib/utils';

// ============================================================================
// Types
// ============================================================================

export interface GlobeMarker {
  lat: number;
  lng: number;
  /** Image path under public/; other hosts need an entry in
   * images.remotePatterns of next.config.js (next/image) */
  src: string;
  label?: string;
  size?: number;
}

export interface Globe3DConfig {
  /** Globe radius */
  radius?: number;
  /** Globe base color (used as fallback or tint) */
  globeColor?: string;
  /** URL to the Earth texture map */
  textureUrl?: string;
  /** URL to the bump/elevation map for terrain */
  bumpMapUrl?: string;
  /** Whether to show atmosphere glow */
  showAtmosphere?: boolean;
  /** Atmosphere color */
  atmosphereColor?: string;
  /** Atmosphere intensity */
  atmosphereIntensity?: number;
  /** Atmosphere blur/softness (higher = more diffuse, default 3) */
  atmosphereBlur?: number;
  /** Terrain bump scale (0 = flat, higher = more pronounced) */
  bumpScale?: number;
  /** Auto rotate speed (0 = disabled) */
  autoRotateSpeed?: number;
  /** Turn the globe with the mouse or by touch. When false, the globe ignores
   * the pointer, so the page under it stays clickable and scrollable. */
  enableRotate?: boolean;
  /** Enable zoom */
  enableZoom?: boolean;
  /** Enable pan */
  enablePan?: boolean;
  /** Min zoom distance */
  minDistance?: number;
  /** Max zoom distance */
  maxDistance?: number;
  /** Initial rotation */
  initialRotation?: { x: number; y: number };
  /** Marker default size */
  markerSize?: number;
  /** Show wireframe overlay */
  showWireframe?: boolean;
  /** Wireframe color */
  wireframeColor?: string;
  /** Ambient light intensity */
  ambientIntensity?: number;
  /** Point light intensity */
  pointLightIntensity?: number;
  /** Background color (null for transparent) */
  backgroundColor?: string | null;
}

interface Globe3DProps {
  /** Array of markers to display on the globe */
  markers?: GlobeMarker[];
  /** Globe configuration */
  config?: Globe3DConfig;
  /** Additional CSS classes */
  className?: string;
  /** Callback when a marker is clicked */
  onMarkerClick?: (marker: GlobeMarker) => void;
  /** Callback when a marker is hovered */
  onMarkerHover?: (marker: GlobeMarker | null) => void;
}

// ============================================================================
// Constants - Earth Texture URLs (NASA Blue Marble)
// ============================================================================

const DEFAULT_EARTH_TEXTURE =
  'https://unpkg.com/three-globe@2.31.0/example/img/earth-day.jpg';
const DEFAULT_BUMP_TEXTURE =
  'https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png';

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Convert latitude/longitude to 3D cartesian coordinates
 */
function latLngToVector3(
  lat: number,
  lng: number,
  radius: number,
): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
}

// ============================================================================
// Marker Component (static - rotation handled by parent group)
// ============================================================================

interface MarkerProps {
  marker: GlobeMarker;
  radius: number;
  defaultSize: number;
  onClick?: (marker: GlobeMarker) => void;
  onHover?: (marker: GlobeMarker | null) => void;
}

function Marker({
  marker,
  radius,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- in the props interface; callers pass it
  defaultSize,
  onClick,
  onHover,
}: MarkerProps) {
  const [hovered, setHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const groupRef = useRef<THREE.Group>(null);
  const imageGroupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  // Surface position (where the line starts)
  const surfacePosition = useMemo(() => {
    return latLngToVector3(marker.lat, marker.lng, radius * 1.001);
  }, [marker.lat, marker.lng, radius]);

  // Top of the line (where the image is) - positioned further out to prevent going inside globe
  const topPosition = useMemo(() => {
    return latLngToVector3(marker.lat, marker.lng, radius * 1.18);
  }, [marker.lat, marker.lng, radius]);

  const lineHeight = topPosition.distanceTo(surfacePosition);

  // Check if marker is facing the camera. Runs every frame, so reuse vectors
  // and only touch React state when visibility actually flips.
  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const cameraDirection = useMemo(() => new THREE.Vector3(), []);
  const visibleRef = useRef(true);
  useFrame(() => {
    if (!imageGroupRef.current) {
      return;
    }

    imageGroupRef.current.getWorldPosition(worldPos);
    worldPos.normalize();
    cameraDirection.copy(camera.position).normalize();

    // Positive dot product means the marker faces the camera.
    const nextVisible = worldPos.dot(cameraDirection) > 0.1;
    if (nextVisible !== visibleRef.current) {
      visibleRef.current = nextVisible;
      setIsVisible(nextVisible);
    }
  });

  const handlePointerEnter = useCallback(() => {
    setHovered(true);
    onHover?.(marker);
  }, [marker, onHover]);

  const handlePointerLeave = useCallback(() => {
    setHovered(false);
    onHover?.(null);
  }, [onHover]);

  const handleClick = useCallback(() => {
    onClick?.(marker);
  }, [marker, onClick]);

  // Calculate line center and orientation
  const { lineCenter, lineQuaternion } = useMemo(() => {
    const center = surfacePosition.clone().lerp(topPosition, 0.5);

    // Calculate rotation to align cylinder with the direction from surface to top
    const direction = topPosition.clone().sub(surfacePosition).normalize();
    const quaternion = new THREE.Quaternion();
    quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);

    return { lineCenter: center, lineQuaternion: quaternion };
  }, [surfacePosition, topPosition]);

  return (
    <group ref={groupRef} visible={isVisible}>
      {/* Pin line from surface to image - properly oriented */}
      <mesh position={lineCenter} quaternion={lineQuaternion}>
        <cylinderGeometry args={[0.003, 0.003, lineHeight, 8]} />
        <meshBasicMaterial
          color={hovered ? '#FFFFFF' : '#8A9BA6'}
          opacity={hovered ? 0.9 : 0.6}
          transparent
        />
      </mesh>

      {/* Pin point at the surface */}
      <mesh position={surfacePosition} quaternion={lineQuaternion}>
        <coneGeometry args={[0.015, 0.04, 8]} />
        <meshBasicMaterial color={hovered ? '#2AABBF' : '#F47D20'} />
      </mesh>

      {/* Circular image at the top */}
      <group position={topPosition} ref={imageGroupRef}>
        <Html
          center
          distanceFactor={10}
          occlude={false}
          sprite
          style={{
            pointerEvents: isVisible ? 'auto' : 'none',
            opacity: isVisible ? 1 : 0,
            transition: 'opacity 0.15s ease-out',
          }}
          transform
          zIndexRange={[100, 0]}
        >
          <div
            className="relative cursor-pointer"
            onClick={handleClick}
            onMouseEnter={handlePointerEnter}
            onMouseLeave={handlePointerLeave}
          >
            {/* Profile marker */}
            <div
              className={cn(
                'overflow-hidden rounded-lg bg-brand-royal-deep shadow-lg transition-all duration-200',
                hovered && 'scale-75 shadow-xl ring-2 ring-white/70',
              )}
              style={{
                width: '8px',
                height: '8px',
              }}
            >
              {/* The marker is scaled up with the globe, hence the larger
                  image */}
              <Image
                alt={marker.label || 'Marker'}
                className="h-full w-full object-cover"
                draggable={false}
                height={64}
                src={marker.src}
                width={64}
              />
            </div>

            {/* Hover tooltip */}
            {hovered && marker.label && (
              <div
                className="absolute bottom-full left-1/2 z-50 mb-2 whitespace-nowrap"
                style={{
                  pointerEvents: 'none',
                  transform: 'translateX(-50%) translateZ(0)',
                  WebkitFontSmoothing: 'antialiased',
                  textRendering: 'geometricPrecision',
                }}
              >
                <div
                  className="rounded-lg border border-white/10 bg-brand-royal-deep/95 px-2 py-1 font-medium text-white shadow-2xl"
                  style={{
                    fontSize: '6px',
                    lineHeight: '10px',
                    transform: 'translateZ(0)',
                  }}
                >
                  {marker.label}
                </div>
              </div>
            )}
          </div>
        </Html>
      </group>
    </group>
  );
}

// ============================================================================
// Rotating Globe with Markers (all rotate together)
// ============================================================================

interface RotatingGlobeProps {
  config: Required<Globe3DConfig>;
  markers: GlobeMarker[];
  onMarkerClick?: (marker: GlobeMarker) => void;
  onMarkerHover?: (marker: GlobeMarker | null) => void;
}

function RotatingGlobe({
  config,
  markers,
  onMarkerClick,
  onMarkerHover,
}: RotatingGlobeProps) {
  const groupRef = useRef<THREE.Group>(null);

  // Load Earth textures
  const [earthTexture, bumpTexture] = useTexture([
    config.textureUrl,
    config.bumpMapUrl,
  ]);

  // Configure textures
  /* eslint-disable react-hooks/immutability -- three.js textures are configured in place */
  useMemo(() => {
    if (earthTexture) {
      earthTexture.colorSpace = THREE.SRGBColorSpace;
      earthTexture.anisotropy = 16;
    }
    if (bumpTexture) {
      bumpTexture.anisotropy = 8;
    }
  }, [earthTexture, bumpTexture]);
  /* eslint-enable react-hooks/immutability */

  // Create geometries
  const geometry = useMemo(() => {
    return new THREE.SphereGeometry(config.radius, 64, 64);
  }, [config.radius]);

  const wireframeGeometry = useMemo(() => {
    return new THREE.SphereGeometry(config.radius * 1.002, 32, 16);
  }, [config.radius]);

  return (
    <group ref={groupRef}>
      {/* Main globe mesh with Earth texture */}
      <mesh geometry={geometry}>
        <meshStandardMaterial
          bumpMap={bumpTexture}
          bumpScale={config.bumpScale * 0.05}
          map={earthTexture}
          metalness={0.0}
          roughness={0.7}
        />
      </mesh>

      {/* Wireframe overlay */}
      {config.showWireframe && (
        <mesh geometry={wireframeGeometry}>
          <meshBasicMaterial
            color={config.wireframeColor}
            opacity={0.08}
            transparent
            wireframe
          />
        </mesh>
      )}

      {/* Markers - now inside the rotating group */}
      {markers.map((marker, index) => (
        <Marker
          defaultSize={config.markerSize}
          key={`marker-${index}-${marker.lat}-${marker.lng}`}
          marker={marker}
          onClick={onMarkerClick}
          onHover={onMarkerHover}
          radius={config.radius}
        />
      ))}
    </group>
  );
}

// ============================================================================
// Atmosphere Component (stays static - doesn't rotate)
// ============================================================================

interface AtmosphereProps {
  radius: number;
  color: string;
  intensity: number;
  blur: number;
}

function Atmosphere({ radius, color, intensity, blur }: AtmosphereProps) {
  // blur controls the fresnel exponent: lower = more diffuse, higher = sharper edge
  // We invert it so higher blur value = more diffuse (lower exponent)
  const fresnelPower = Math.max(0.5, 5 - blur);

  const atmosphereMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        atmosphereColor: { value: new THREE.Color(color) },
        intensity: { value: intensity },
        fresnelPower: { value: fresnelPower },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 atmosphereColor;
        uniform float intensity;
        uniform float fresnelPower;
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          float fresnel = pow(1.0 - abs(dot(vNormal, normalize(-vPosition))), fresnelPower);
          gl_FragColor = vec4(atmosphereColor, fresnel * intensity);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
  }, [color, intensity, fresnelPower]);

  return (
    <mesh scale={[1.12, 1.12, 1.12]}>
      <sphereGeometry args={[radius, 64, 32]} />
      <primitive attach="material" object={atmosphereMaterial} />
    </mesh>
  );
}

// ============================================================================
// Scene Component
// ============================================================================

interface SceneProps {
  markers: GlobeMarker[];
  config: Required<Globe3DConfig>;
  onMarkerClick?: (marker: GlobeMarker) => void;
  onMarkerHover?: (marker: GlobeMarker | null) => void;
}

function Scene({ markers, config, onMarkerClick, onMarkerHover }: SceneProps) {
  const { camera } = useThree();

  // Set initial camera position (pulled back to accommodate markers)
  React.useEffect(() => {
    camera.position.set(0, 0, config.radius * 3.5);
    camera.lookAt(0, 0, 0);
  }, [camera, config.radius]);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={config.ambientIntensity} />
      <directionalLight
        color="#FFFFFF"
        intensity={config.pointLightIntensity}
        position={[config.radius * 5, config.radius * 2, config.radius * 5]}
      />
      <directionalLight
        color="#9FB6C6"
        intensity={config.pointLightIntensity * 0.3}
        position={[-config.radius * 3, config.radius, -config.radius * 2]}
      />

      {/* Rotating Globe with Markers */}
      <RotatingGlobe
        config={config}
        markers={markers}
        onMarkerClick={onMarkerClick}
        onMarkerHover={onMarkerHover}
      />

      {/* Atmosphere (static) */}
      {config.showAtmosphere && (
        <Atmosphere
          blur={config.atmosphereBlur}
          color={config.atmosphereColor}
          intensity={config.atmosphereIntensity}
          radius={config.radius}
        />
      )}

      {/* Controls */}
      <OrbitControls
        autoRotate={config.autoRotateSpeed > 0}
        autoRotateSpeed={config.autoRotateSpeed}
        dampingFactor={0.1}
        enableDamping
        enablePan={config.enablePan}
        enableRotate={config.enableRotate}
        enableZoom={config.enableZoom}
        makeDefault
        maxDistance={config.maxDistance}
        minDistance={config.minDistance}
        rotateSpeed={0.4}
      />
    </>
  );
}

// ============================================================================
// Loading Fallback
// ============================================================================

function LoadingFallback() {
  return (
    <Html center>
      <div className="flex shrink-0 flex-col items-center gap-3">
        <span className="inline-block shrink-0 text-sm text-brand-muted-dark">
          Loading globe...
        </span>
      </div>
    </Html>
  );
}

// ============================================================================
// Main Globe3D Component
// ============================================================================

const defaultConfig: Required<Globe3DConfig> = {
  radius: 2,
  globeColor: '#012538',
  textureUrl: DEFAULT_EARTH_TEXTURE,
  bumpMapUrl: DEFAULT_BUMP_TEXTURE,
  showAtmosphere: false,
  atmosphereColor: '#2AABBF',
  atmosphereIntensity: 0.5,
  atmosphereBlur: 2,
  bumpScale: 1,
  autoRotateSpeed: 0.3,
  enableRotate: true,
  enableZoom: false,
  enablePan: false,
  minDistance: 5,
  maxDistance: 15,
  initialRotation: { x: 0, y: 0 },
  markerSize: 0.06,
  showWireframe: false,
  wireframeColor: '#2AABBF',
  ambientIntensity: 0.6,
  pointLightIntensity: 1.5,
  backgroundColor: null,
};
export function Globe3D({
  markers = [],
  config = {},
  className,
  onMarkerClick,
  onMarkerHover,
}: Globe3DProps) {
  const mergedConfig = useMemo(
    () => ({ ...defaultConfig, ...config }),
    [config],
  );

  // const [selectedMarker, setSelectedMarker] =
  //   useState<GlobeMarker | null>(null);

  const handleMarkerClick = useCallback(
    (marker: GlobeMarker) => {
      onMarkerClick?.(marker);
    },
    [onMarkerClick],
  );

  // Stop the render loop while the globe is off screen or the tab is hidden.
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOnScreen, setIsOnScreen] = useState(true);
  useEffect(() => {
    const element = containerRef.current;
    if (!element) {
      return;
    }
    let intersecting = true;
    const update = () =>
      setIsOnScreen(intersecting && document.visibilityState === 'visible');
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  return (
    <div className={cn('relative w-full', className)}>
      {/* Globe */}
      <div className="relative h-[500px] w-full" ref={containerRef}>
        <Canvas
          camera={{
            fov: 45,
            near: 0.1,
            far: 1000,
            position: [0, 0, mergedConfig.radius * 3.5],
          }}
          dpr={[1, 1.5]}
          frameloop={isOnScreen ? 'always' : 'never'}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          // Size the canvas from the layout, not the screen: an entrance
          // animation that scales the globe up (ZoomIn on the home page)
          // would otherwise leave it drawn at its starting size.
          resize={{ offsetSize: true }}
          style={{
            background: mergedConfig.backgroundColor || 'transparent',
            ...(!mergedConfig.enableRotate && { pointerEvents: 'none' }),
          }}
        >
          <Suspense fallback={<LoadingFallback />}>
            <Scene
              config={mergedConfig}
              markers={markers}
              onMarkerClick={handleMarkerClick}
              onMarkerHover={onMarkerHover}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Selected Contributor */}
      {/* {selectedMarker?.profile && (
        <div className="mx-auto mt-8 w-full max-w-2xl px-4">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-brand-royal-deep/80 p-6 backdrop-blur-xl">
            {/* Close *
            <button
              onClick={() => setSelectedMarker(null)}
              className="absolute right-4 top-4 text-brand-muted transition-colors hover:text-white"
              aria-label="Close profile"
            >
              ×
            </button>

            <div className="flex items-start gap-5">
              {/* Profile image *
              <Image
                src={
                  selectedMarker.profile.image ||
                  selectedMarker.src
                }
                alt={selectedMarker.profile.name}
                className="h-20 w-20 shrink-0 rounded-full object-cover ring-1 ring-white/10"
                height={80}
                width={80}
              />

              {/* Main info *
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-semibold text-white">
                  {selectedMarker.profile.name}
                </h3>

                {selectedMarker.profile.roles &&
                  selectedMarker.profile.roles.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedMarker.profile.roles.map(
                        (role, index) => (
                          <span
                            key={`${role}-${index}`}
                            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-brand-muted-dark"
                          >
                            {role}
                          </span>
                        ),
                      )}
                    </div>
                  )}
              </div>
            </div>

            {/* Contact / links *
            {(selectedMarker.profile.email ||
              selectedMarker.profile.github ||
              selectedMarker.profile.linkedin ||
              selectedMarker.profile.website) && (
              <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">
                {selectedMarker.profile.email && (
                  <a
                    href={`mailto:${selectedMarker.profile.email}`}
                    className="text-sm text-brand-muted-dark transition-colors hover:text-white"
                  >
                    Email
                  </a>
                )}

                {selectedMarker.profile.github && (
                  <a
                    href={selectedMarker.profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-brand-muted-dark transition-colors hover:text-white"
                  >
                    GitHub ↗
                  </a>
                )}

                {selectedMarker.profile.linkedin && (
                  <a
                    href={selectedMarker.profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-brand-muted-dark transition-colors hover:text-white"
                  >
                    LinkedIn ↗
                  </a>
                )}

                {selectedMarker.profile.website && (
                  <a
                    href={selectedMarker.profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-brand-muted-dark transition-colors hover:text-white"
                  >
                    Website ↗
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )} */}
    </div>
  );
}
export default Globe3D;
