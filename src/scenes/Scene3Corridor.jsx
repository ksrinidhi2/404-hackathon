import { useCallback, useState } from 'react';
import { TopControlsLayer } from '../components/TopControlsLayer';
import { Scene3CorridorView } from '../components/Scene3CorridorView';
import { Scene3DoorView } from '../components/Scene3DoorView';
import './Scene3Corridor.css';

const SUB_SCENES = Object.freeze({
  CORRIDOR: '3a-corridor',
  DOOR_404: '3b-door',
});

/**
 * Scene3Corridor
 * Scene 3 — The Haunted Corridor (3A) & Room 404 Entrance (3B).
 */
export function Scene3Corridor({
  isSoundEnabled,
  onToggleSound,
  onReturnHome,
  onPlayFootsteps,
  onCleanupCorridorAudio,
  onPlayWhisper,
  onPlayUnlock,
  onPlayCreak,
  onCleanupAudio,
  onCompleteScene3,
  isExitingToBlack = false,
}) {
  const [subScene, setSubScene] = useState(SUB_SCENES.CORRIDOR);

  const handleReachRoom = useCallback(() => {
    setSubScene(SUB_SCENES.DOOR_404);
  }, []);

  return (
    <section
      className="scene-corridor"
      aria-label="Scene 3: The Haunted Corridor and Room 404 Entrance"
    >
      <TopControlsLayer
        immediate
        onReturnHome={onReturnHome}
        isSoundEnabled={isSoundEnabled}
        onToggleSound={onToggleSound}
        disabled={isExitingToBlack}
      />

      {subScene === SUB_SCENES.CORRIDOR && (
        <Scene3CorridorView
          isSoundEnabled={isSoundEnabled}
          onPlayFootsteps={onPlayFootsteps}
          onPlayWhisper={onPlayWhisper}
          onCleanupCorridorAudio={onCleanupCorridorAudio}
          onReachRoom={handleReachRoom}
        />
      )}

      {subScene === SUB_SCENES.DOOR_404 && (
        <Scene3DoorView
          onPlayUnlock={onPlayUnlock}
          onPlayCreak={onPlayCreak}
          onCleanupAudio={onCleanupAudio}
          onEnterRoom={onCompleteScene3}
          isExitingToBlack={isExitingToBlack}
        />
      )}
    </section>
  );
}
