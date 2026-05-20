import { useEffect, useRef, useState } from "react";
import "../../css/DebugInfo.css";
const DebugInfo = ({
    totalEnvironmentObjects,
    terrainBuilderRef,
}) => {
    const [fps, setFps] = useState(0);
    const [cameraPosition, setCameraPosition] = useState({ x: 0, y: 0, z: 0 });
    const [previewPosition, setPreviewPosition] = useState({ x: 0, y: 0, z: 0 });
    const frameTimesRef = useRef([]);
    const lastTimeRef = useRef(performance.now());
    const frameRef = useRef(null);
    const sceneUpdateRef = useRef(null);

    const formatCoordinate = (value, precision = 10) => {
        if (!Number.isFinite(value)) {
            return 0;
        }
        return Math.round(value * precision) / precision;
    };

    useEffect(() => {
        const measureFps = () => {
            const now = performance.now();
            const delta = now - lastTimeRef.current;
            lastTimeRef.current = now;

            if (delta < 1000) {
                frameTimesRef.current.push(delta);

                if (frameTimesRef.current.length > 60) {
                    frameTimesRef.current.shift();
                }

                const avg =
                    frameTimesRef.current.reduce((sum, time) => sum + time, 0) /
                    frameTimesRef.current.length;
                const currentFps = Math.round(1000 / avg);

                setFps(currentFps);
            }
            frameRef.current = requestAnimationFrame(measureFps);
        };

        frameRef.current = requestAnimationFrame(measureFps);
        return () => {
            if (frameRef.current) {
                cancelAnimationFrame(frameRef.current);
            }
        };
    }, [terrainBuilderRef]);

    useEffect(() => {
        const updateScenePositionInfo = () => {
            const camera = terrainBuilderRef?.current?.cameraRef;
            if (camera) {
                setCameraPosition({
                    x: camera.position.x,
                    y: camera.position.y,
                    z: camera.position.z,
                });
            }
            const preview = terrainBuilderRef?.current?.previewPositionRef;
            if (preview) {
                setPreviewPosition({
                    x: preview.x,
                    y: preview.y,
                    z: preview.z,
                });
            }
            sceneUpdateRef.current = requestAnimationFrame(updateScenePositionInfo);
        };
        sceneUpdateRef.current = requestAnimationFrame(updateScenePositionInfo);
        return () => {
            if (sceneUpdateRef.current) {
                cancelAnimationFrame(sceneUpdateRef.current);
            }
        };
    }, [terrainBuilderRef]);

    return (
        <div className="w-full h-fit text-xs font-normal gap-y-1 flex flex-col text-[#F1F1F1]"
        >
            <div className="flex justify-between w-full text-right opacity-0 duration-150 fade-down"
                style={{
                    animationDelay: "0.03s"
                }}
            >
                <span className="text-left text-xs text-[#F1F1F1] whitespace-nowrap">FPS:</span>
                <span className="text-right">
                    <b
                        className={
                            fps < 30
                                ? "fps-low"
                                : fps < 50
                                    ? "fps-medium"
                                    : "fps-high"
                        }
                    >
                        {fps}
                    </b>
                </span>
            </div>
            <div className="flex justify-between w-full text-right opacity-0 duration-150 fade-down"
                style={{
                    animationDelay: "0.06s"
                }}
            >
                <span className="text-left text-xs text-[#F1F1F1] whitespace-nowrap">Preview Position</span>
                <span className="text-right">
                    {`${formatCoordinate(previewPosition.x, 10)}, ${formatCoordinate(previewPosition.y, 100)}, ${formatCoordinate(previewPosition.z, 100)}`}
                </span>
            </div>
            <div className="flex justify-between w-full text-right opacity-0 duration-150 fade-down"
                style={{
                    animationDelay: "0.09s"
                }}
            >
                <span className="text-left text-xs text-[#F1F1F1] whitespace-nowrap">Camera Position</span>
                <span className="text-right">
                    {`${Math.round(cameraPosition.x)}, ${Math.round(cameraPosition.y)}, ${Math.round(cameraPosition.z)}`}
                </span>
            </div>
            <div className="flex justify-between w-full text-right opacity-0 duration-150 fade-down"
                style={{
                    animationDelay: "0.12s"
                }}
            >
                <span className="text-left text-xs text-[#F1F1F1] whitespace-nowrap">Total Blocks:</span>
                <span className="">
                    {terrainBuilderRef?.current?.totalBlocksRef || 0}
                </span>
            </div>
            <div className="flex justify-between w-full text-right opacity-0 duration-150 fade-down"
                style={{
                    animationDelay: "0.15s"
                }}
            >
                <span className="text-left text-xs text-[#F1F1F1] whitespace-nowrap">Total Env. Objects:</span>
                <span className="text-right">{totalEnvironmentObjects}
                </span>
            </div>
        </div>
    );
};
export default DebugInfo;
