import s from "./BugScene.module.css";

export async function BugScene() {
  return <div className={s.scene} data-scene="bug" aria-hidden="true" />;
}
