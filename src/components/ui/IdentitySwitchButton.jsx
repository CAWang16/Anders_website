export function IdentitySwitchButton({
  enabled,
  busy,
  switched,
  reducedMotion,
  onSwitch,
}) {
  const label = switched ? "摘下報童帽 · 回到日常" : "戴上報童帽 · 切換身份";

  return (
    <button
      type="button"
      className="identity-button"
      onClick={onSwitch}
      disabled={!enabled || busy}
      aria-busy={busy}
      aria-describedby="identity-help"
    >
      <span aria-hidden="true" className="identity-button__number">
        {switched ? "02" : "01"}
      </span>
      <span>{busy ? "身份切換中…" : label}</span>
      <span aria-hidden="true" className="identity-button__arrow">
        →
      </span>
      <span className="sr-only">
        {reducedMotion ? "已停用大型動態效果。" : "角色動畫將平滑切換。"}
      </span>
    </button>
  );
}
