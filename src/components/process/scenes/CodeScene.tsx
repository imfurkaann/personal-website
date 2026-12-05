import s from "./CodeScene.module.css";

export async function CodeScene() {
  return <div className={s.scene} data-scene="code" aria-hidden="true" />;
}
