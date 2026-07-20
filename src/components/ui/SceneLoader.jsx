import { useProgress } from "@react-three/drei";

export function SceneLoader() {
  const { active, progress } = useProgress();

  if (!active) return null;

  return (
    <div className="scene-loader" role="status" aria-live="polite">
      <span>正在布置教室</span>
      <span className="scene-loader__value">{Math.round(progress)}%</span>
      <span className="scene-loader__track" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress / 100})` }} />
      </span>
    </div>
  );
}
