import { Button } from 'open-design-ui/button';
import {
  Dropdown,
  DropdownContent,
  DropdownGroup,
  DropdownGroupLabel,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from 'open-design-ui/dropdown';
import {
  RiArrowDownSLine,
  RiBookOpenLine,
  RiClaudeFill,
  RiCursorLine,
  RiFileCopyLine,
  RiOpenaiFill,
  RiSparkling2Line,
  RiTerminalBoxLine,
} from 'open-design-ui/icons';
import {
  agentClients,
  agentLaunchPrompt,
  agentLaunchPromptEn,
  commands,
  endpoints,
  endpointsEn,
  starter,
  starterEn,
  type AgentClient,
} from './agent-data';
import { CodeBlock } from './code-block';
import { useCopyFeedback } from './copy-button';
import { useLocale } from './locale';
import { navigate, withBase } from './navigation';

function clientIcon(id: AgentClient['id']) {
  if (id === 'cursor') return <RiCursorLine />;
  if (id === 'codex' || id === 'chatgpt') return <RiOpenaiFill />;
  return <RiClaudeFill />;
}

function copyClipboard(text: string) {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return;
  void navigator.clipboard.writeText(text).catch(() => {});
}

export function AgentConnectMenu({
  label,
  showGuideItem = true,
}: {
  label?: string;
  showGuideItem?: boolean;
}) {
  const notify = useCopyFeedback();
  const { isEn, t } = useLocale();
  const promptText = isEn ? agentLaunchPromptEn : agentLaunchPrompt;
  const buttonLabel = label ?? t('Agent 接入', 'Connect Agent');

  const launchClient = (client: AgentClient) => {
    const clientName = isEn ? client.enLabel : client.label;
    const url = client.buildUrl(promptText);
    copyClipboard(promptText);
    if (client.kind === 'web') {
      window.open(url, '_blank', 'noopener,noreferrer');
      notify(
        t(
          `已在 ${clientName} 填入安装指令（同时已复制）`,
          `Opened ${clientName} with setup prompt (also copied to clipboard)`,
        ),
      );
    } else {
      const link = document.createElement('a');
      link.href = url;
      link.rel = 'noopener noreferrer';
      link.click();
      notify(
        t(
          `正在拉起 ${clientName} 并填入安装指令（同时已复制，未自动填入可直接粘贴）`,
          `Launching ${clientName} with setup prompt (also copied — paste if needed)`,
        ),
      );
    }
  };

  const copyPrompt = () => {
    copyClipboard(promptText);
    notify(
      t(
        '已复制 Agent 接入指令，直接粘贴到任意 Agent 输入框即可',
        'Copied Agent setup prompt — paste into any Agent input',
      ),
    );
  };

  const copyCommand = () => {
    copyClipboard(commands.skill);
    notify(t(`已复制 ${commands.skill}`, `Copied ${commands.skill}`));
  };

  return (
    <Dropdown>
      <DropdownTrigger
        render={
          <Button
            type="button"
            variant="primary"
            size="lg"
            className="home-cta-btn agent-connect-btn"
            icon={<RiSparkling2Line />}
          />
        }
      >
        {buttonLabel}
        <RiArrowDownSLine size={16} className="agent-connect-caret" aria-hidden="true" />
      </DropdownTrigger>
      <DropdownContent placement="bottom-start" sideOffset={8} className="agent-connect-menu">
        <DropdownGroup>
          <DropdownGroupLabel>
            {t('选择客户端 · 拉起并填入安装指令', 'Pick a client · launch with setup prompt')}
          </DropdownGroupLabel>
          {agentClients.map((client) => (
            <DropdownItem
              key={client.id}
              icon={clientIcon(client.id)}
              shortcut={isEn ? client.enHint : client.hint}
              onClick={() => launchClient(client)}
            >
              {isEn ? client.enLabel : client.label}
            </DropdownItem>
          ))}
        </DropdownGroup>
        <DropdownSeparator />
        <DropdownGroup>
          <DropdownGroupLabel>
            {t('复制给其他 Agent（Claude Code / Antigravity / CLI）', 'Copy for other agents (Claude Code / Antigravity / CLI)')}
          </DropdownGroupLabel>
          <DropdownItem icon={<RiFileCopyLine />} shortcut="Prompt" onClick={copyPrompt}>
            {t('复制完整接入指令', 'Copy full setup prompt')}
          </DropdownItem>
          <DropdownItem icon={<RiTerminalBoxLine />} shortcut="CLI" onClick={copyCommand}>
            {t('仅复制 Skill 安装命令', 'Copy Skill install command')}
          </DropdownItem>
        </DropdownGroup>
        {showGuideItem ? (
          <>
            <DropdownSeparator />
            <DropdownItem
              icon={<RiBookOpenLine />}
              shortcut={t('指南 ↗', 'Guide ↗')}
              onClick={() => navigate('/guide#agent-skills')}
            >
              {t('查看 Agent 接入与迁移指南', 'Agent setup & migration guide')}
            </DropdownItem>
          </>
        ) : null}
      </DropdownContent>
    </Dropdown>
  );
}

export function AgentGuide() {
  const { isEn, t } = useLocale();
  const endpointEntries = Object.entries(isEn ? endpointsEn : endpoints);

  return (
    <section id="agent-skills" className="docs-section agent-guide">
      <div className="section-heading">
        <h2>{t('Agent Skills 与 AI 协作', 'Agent Skills & AI Workflow')}</h2>
      </div>
      <p>
        {isEn ? (
          <>
            Install the <code>open-design-ui</code> Skill in your app repository. Use the launcher below to open your
            coding agent with a prefilled setup prompt, or let Codex, Claude Code, Cursor, and Antigravity load{' '}
            <code>rules/styling.md</code>, <code>rules/composition.md</code>, and <code>rules/icons.md</code> on demand.
          </>
        ) : (
          <>
            在应用仓库中安装 <code>open-design-ui</code>。点击下方按钮可直接选择客户端拉起并填入安装指令，或让
            Codex、Claude Code、Cursor、Antigravity 等编程助手按任务读取
            <code> rules/styling.md</code>（样式）、<code>rules/composition.md</code>（组合与交互）和
            <code> rules/icons.md</code>（图标）。
          </>
        )}
      </p>
      <div className="scene-row">
        <AgentConnectMenu showGuideItem={false} />
      </div>
      <CodeBlock
        label={t('应用开发 · 安装消费端 Skill', 'App consumer · install Skill')}
        text={commands.skill}
      />
      <CodeBlock
        label={t('提示词 · 一键接入', 'Prompt · quick connect')}
        text={isEn ? agentLaunchPromptEn : agentLaunchPrompt}
      />
      <CodeBlock
        label={t('提示词 · 首个表单实战', 'Prompt · build first form')}
        text={isEn ? starterEn : starter}
      />
      <CodeBlock
        label={t('提示词 · 迁移原生控件', 'Prompt · migrate native controls')}
        text={
          isEn
            ? 'Record native button and slider handlers, keyboard behavior, and disabled states first, then migrate them to Button and Slider via registry.json. Preserve native type, accessible names, and commit semantics. Lazy-load open-design-ui/inspector behind ?debug=ui, install open-design-ui-lint, run npx odui-lint --changed, and report remaining gaps.'
            : '先记录按钮与滑块的事件、键盘和禁用状态，再按 registry.json 替换为 Button 和 Slider。保留 type、可访问名称和提交时机。按指南懒加载检查器，用 ?debug=ui 对照原生与共享控件，安装 open-design-ui-lint 并执行 npx odui-lint --changed，报告剩余差异。'
        }
      />
      <p>
        {isEn
          ? 'Contributing to Open Design UI itself? Select all four Skills when prompted: odui-dev (live preview & theme audit), odui-build (new components & registry updates), and odui-check (full compliance gate).'
          : '维护组件库时选择全部四项。另三个 Skill 分别用于预览与主题检查（odui-dev）、开发组件与更新注册表（odui-build）、运行完整验证（odui-check）。'}
      </p>
      <CodeBlock
        label={t('组件库贡献者 · 选择全部 Skills', 'Library contributors · all 4 Skills')}
        text={commands.all}
      />
      <div className="table-scroll">
        <table className="property-table">
          <thead>
            <tr>
              <th>{t('Agent 资源', 'Agent Resource')}</th>
              <th>{t('用途', 'Contents')}</th>
            </tr>
          </thead>
          <tbody>
            {endpointEntries.map(([name, description]) => (
              <tr key={name}>
                <td>
                  <a href={withBase('/' + name)}>/{name}</a>
                </td>
                <td>{description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
