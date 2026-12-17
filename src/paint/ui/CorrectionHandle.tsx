export function CorrectionHandle({ split, focused }: { split: number; focused: boolean }) {
  return (
    <div
      aria-hidden="true"
      style={{
        pointerEvents: 'none',
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: split + '%',
        width: 2,
        background: 'white',
        transform: 'translateX(-50%)',
        boxShadow: '0 0 4px #000',
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%,-50%)',
          display: 'grid',
          placeItems: 'center',
          width: 34,
          height: 34,
          background: '#191919e6',
          color: 'white',
          fontSize: 19,
          lineHeight: 1,
          borderRadius: '50%',
          border: '2px solid white',
          boxShadow: '0 1px 5px #0009',
          outline: focused ? '3px solid #ffcf71' : undefined,
        }}
      >
        ↔
      </span>
    </div>
  );
}
