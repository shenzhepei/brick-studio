import { Component, ReactNode, Suspense } from "react";
import { BRICK_UNIT, Brick } from "../types";
import { PartGeometry } from "./PartGeometry";

interface Props {
  brick: Brick;
  selected: boolean;
  hovered: boolean;
  ghost?: boolean;
  invalid?: boolean;
}

function PartPlaceholder({ brick, ghost, invalid, failed = false }: Pick<Props, "brick" | "ghost" | "invalid"> & { failed?: boolean }) {
  const color = failed || invalid ? "#d93025" : brick.color;
  const opacity = failed ? 0.5 : ghost ? 0.28 : 0.18;
  return (
    <mesh position={[0, brick.part.height / 2, 0]} raycast={ghost ? () => null : undefined}>
      <boxGeometry args={[brick.part.width * BRICK_UNIT, brick.part.height, brick.part.depth * BRICK_UNIT]} />
      <meshStandardMaterial color={color} transparent opacity={opacity} depthWrite={!ghost} />
    </mesh>
  );
}

class PartErrorBoundary extends Component<Props & { children: ReactNode }, { failedFile: string | null }> {
  state = { failedFile: null as string | null };

  static getDerivedStateFromError() {
    return { failedFile: "failed" };
  }

  componentDidUpdate(previous: Props) {
    if (previous.brick.part.file !== this.props.brick.part.file && this.state.failedFile) this.setState({ failedFile: null });
  }

  render() {
    if (this.state.failedFile) return <PartPlaceholder {...this.props} failed />;
    return this.props.children;
  }
}

export function PartModel(props: Props) {
  return (
    <PartErrorBoundary {...props}>
      <Suspense fallback={<PartPlaceholder {...props} />}>
        <PartGeometry {...props} />
      </Suspense>
    </PartErrorBoundary>
  );
}
