import type { Session } from '../../state/session';
import { trackEvent } from '../../analytics/events';
import { ESTIMATED_MINUTES, LENS_COUNT, METHOD_FRAMEWORK, PRODUCT_NAME, PRODUCT_VERSION_LABEL, QUESTION_COUNT } from '../../product';
import { announce, focusHeading } from '../a11y';
import { escapeHtml, screenShell, storageBanner } from '../components';

export interface IntroActions {
  start(force: boolean): void;
  viewResult(): void;
  tarot(): void;
  bazi(): void;
}

export function renderIntro(root: HTMLElement, session: Session, actions: IntroActions): void {
  const state = session.state();
  const issue = session.loadIssue();
  const invalidDraft = issue?.kind === 'invalid';
  const hasResult = Boolean(state.result);
  const hasProgress = Object.keys(state.answers).length > 0 && !hasResult;
  const primaryLabel = invalidDraft ? '清空旧草稿并重新开始' : hasResult ? '查看上次结果' : hasProgress ? '继续上次研究' : '开始研究';

  const content = `
    <section class="hero" aria-labelledby="intro-title">
      <p class="eyebrow">A SINGLE-CASE STUDY OF YOU · ${PRODUCT_VERSION_LABEL}</p>
      <h1 id="intro-title" tabindex="-1"><span class="title-line">关于你</span><span class="title-line">只研究你一个</span></h1>
      <p class="lede">回答 30 个情境选择，得到一份以你为唯一样本的人格观察报告：主原型、荣格八维职业定位、竞争解释，外加一份六镜文化附录。</p>
      ${invalidDraft ? `
        <div class="notice notice-error" role="alert">
          <strong>旧版草稿无法恢复</strong>
          <p>${escapeHtml(issue.reason)}。旧数据会保留到你主动确认清除。</p>
        </div>
      ` : storageBanner(session)}
      <div class="action-row">
        <button class="primary-button" id="intro-primary" type="button">${escapeHtml(primaryLabel)}</button>
        ${hasResult ? '<button class="secondary-button" id="intro-restart" type="button">重新研究</button>' : ''}
      </div>
      <div class="meta-row">
        <span>约 ${ESTIMATED_MINUTES} 分钟</span>
        <span>${QUESTION_COUNT} 道题</span>
        <span>无需登录</span>
        <span>${LENS_COUNT} 镜附录</span>
      </div>
      <p class="research-note"><span>研究方法 · 单案例自然观察</span><span>研究对象 · 你 · n=1</span><span class="rn-wide">方法框架 · ${METHOD_FRAMEWORK}</span></p>
      <p class="disclaimer">娱乐性自我报告，不构成心理/医疗诊断、命理预测或现实决策依据</p>
    </section>

    <section class="series" aria-labelledby="series-title">
      <div class="series-head">
        <h2 id="series-title">站内还能做什么</h2>
        <p>两个更短的实验，各自独立，不用先做主测：塔罗抽三张牌，出生节律排四柱；结果都只留在本地。</p>
      </div>
      <ul class="series-list">
        <li>
          <span class="series-time">约 2 分钟</span>
          <strong>塔罗三牌</strong>
          <p>当下、张力、下一步三张牌，78 张不重复抽取。</p>
          <button class="secondary-button series-go" id="series-tarot" type="button">抽三张 <span class="series-arrow" aria-hidden="true">→</span></button>
        </li>
        <li>
          <span class="series-time">约 1 分钟</span>
          <strong>出生节律</strong>
          <p>浏览器本地排四柱，看五行分布与日主；出生信息不上传。</p>
          <button class="secondary-button series-go" id="series-bazi" type="button">去排盘 <span class="series-arrow" aria-hidden="true">→</span></button>
        </li>
      </ul>
    </section>
  `;

  root.innerHTML = screenShell(content, 'intro-shell');
  document.title = PRODUCT_NAME;
  root.querySelector<HTMLButtonElement>('#intro-primary')?.addEventListener('click', () => {
    if (invalidDraft) {
      trackEvent('test_start');
      announce('旧草稿已清除，重新开始研究');
      actions.start(true);
      return;
    }
    if (hasResult) {
      actions.viewResult();
      return;
    }
    session.start(false);
    if (!hasProgress) {
      trackEvent('test_start');
    }
    announce(hasProgress ? '继续上次研究' : '研究开始');
    actions.start(false);
  });
  root.querySelector<HTMLButtonElement>('#intro-restart')?.addEventListener('click', () => {
    actions.start(true);
  });
  root.querySelector<HTMLButtonElement>('#series-tarot')?.addEventListener('click', () => {
    trackEvent('series_open', { target: 'tarot' });
    actions.tarot();
  });
  root.querySelector<HTMLButtonElement>('#series-bazi')?.addEventListener('click', () => {
    trackEvent('series_open', { target: 'bazi' });
    actions.bazi();
  });
  window.requestAnimationFrame(() => focusHeading());
}
