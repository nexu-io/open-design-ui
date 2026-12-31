import { useState } from 'react';
import { Alert } from 'open-design-ui/alert';
import { Avatar } from 'open-design-ui/avatar';
import { Badge } from 'open-design-ui/badge';
import { Blur } from 'open-design-ui/blur';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'open-design-ui/breadcrumb';
import { Button } from 'open-design-ui/button';
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from 'open-design-ui/dropdown';
import {
  RiArrowDownSLine,
  RiCheckLine,
  RiGitPullRequestLine,
  RiHeartFill,
  RiHeartLine,
  RiSearchLine,
  RiSendPlaneLine,
} from 'open-design-ui/icons';
import { Input } from 'open-design-ui/input';
import { Layout } from 'open-design-ui/layout';
import { Masonry } from 'open-design-ui/masonry';
import { Mentions } from 'open-design-ui/mentions';
import { Menu, MenuItem } from 'open-design-ui/menu';
import { Pagination } from 'open-design-ui/pagination';
import { Popover, PopoverContent, PopoverTrigger } from 'open-design-ui/popover';
import { Tabs, TabsList, TabsPanel, TabsTrigger } from 'open-design-ui/tabs';
import { TabsSliding } from 'open-design-ui/tabs-sliding';
import { TaskProgress, ThinkingStatus } from 'open-design-ui';
import { artworks } from './artworks';
import { memberAvatars } from './demos/mentions';
import { useLocale } from './locale';
import { withBase } from './navigation';

const size = 6;

const CATEGORY_TABS = [
  { id: 'all', zh: '全部', en: 'All' },
  { id: '水境', zh: '水境', en: 'Water' },
  { id: '花与人', zh: '花与人', en: 'Flora' },
  { id: '原野', zh: '原野', en: 'Field' },
  { id: '抽象', zh: '抽象', en: 'Abstract' },
  { id: 'saved', zh: '收藏', en: 'Saved' },
] as const;

export function Gallery() {
  const { isEn, t } = useLocale();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [reverse, setReverse] = useState(false);
  const [category, setCategory] = useState<string>('all');
  const [likes, setLikes] = useState<string[]>([]);

  const needle = query.trim().toLowerCase();
  const matches = artworks.filter(
    ({ title, category: group, enTitle, enCategory }) =>
      `${title} ${group} ${enTitle} ${enCategory}`.toLowerCase().includes(needle) &&
      (category === 'all' || group === category || (category === 'saved' && likes.includes(title))),
  );
  if (reverse) matches.reverse();
  const current = Math.min(page, Math.ceil(matches.length / size) || 1);

  const galleryBody = matches.length ? (
    <Masonry columns={{ base: 1, sm: 2, md: 3 }} gap="md">
      {matches.slice((current - 1) * size, current * size).map((art, i) => {
        const displayTitle = isEn ? art.enTitle : art.title;
        const displayCategory = isEn ? art.enCategory : art.category;
        const liked = likes.includes(art.title);
        const ratio = [1.55, 1.08, 1.35, 1.09, 1.28, 1.58][i];
        return (
          <Masonry.Item
            key={art.title}
            estimatedHeight={300 / ratio}
            className="asset-art"
            style={{ aspectRatio: ratio }}
          >
            <img src={art.src} alt={displayTitle} loading="lazy" />
            <Blur className="scene-row asset-caption">
              <strong>{displayTitle}</strong> {displayCategory}
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="scene-end"
                aria-label={t('收藏' + displayTitle, 'Save ' + displayTitle)}
                aria-pressed={liked}
                icon={liked ? <RiHeartFill /> : <RiHeartLine />}
                onClick={() =>
                  setLikes(liked ? likes.filter((item) => item !== art.title) : [...likes, art.title])
                }
              />
            </Blur>
          </Masonry.Item>
        );
      })}
    </Masonry>
  ) : (
    <p className="empty">
      {t('暂无匹配素材，请切换系列或修改关键词。', 'No matching assets. Try another series or keyword.')}
    </p>
  );

  return (
    <div className="collection scene-stack">
      <div className="scene-row">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>Drift Studio</BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{t('灵感素材', 'Inspiration')}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Badge count={matches.length} showZero />
        <div className="scene-end scene-row">
          <Input
            aria-label={t('搜索素材', 'Search assets')}
            prefix={<RiSearchLine />}
            placeholder={t('搜索作品或系列', 'Search works or series')}
            value={query}
            onValueChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
          />
          <Avatar src={withBase(memberAvatars.Mia)} alt="Mia" fallback="M" size="sm" />
        </div>
      </div>
      <div className="gallery-tabs-wrap">
        <TabsSliding
          className="gallery-tabs"
          label={t('素材系列', 'Asset series')}
          onValueChange={(value) => {
            setCategory(value);
            setPage(1);
          }}
          items={CATEGORY_TABS.map((tab) => ({
            value: tab.id,
            label: isEn ? tab.en : tab.zh,
            content: tab.id === category ? galleryBody : null,
          }))}
        />
        <div className="gallery-sort">
          <Dropdown>
            <DropdownTrigger>
              {reverse ? t('最早优先', 'Oldest first') : t('最新优先', 'Newest first')} <RiArrowDownSLine />
            </DropdownTrigger>
            <DropdownContent>
              {[t('最新优先', 'Newest first'), t('最早优先', 'Oldest first')].map((value, i) => (
                <DropdownItem
                  key={value}
                  onClick={() => {
                    setReverse(!!i);
                    setPage(1);
                  }}
                >
                  {value}
                </DropdownItem>
              ))}
            </DropdownContent>
          </Dropdown>
        </div>
      </div>
      <Pagination
        page={current}
        pageSize={size}
        total={matches.length}
        onChange={setPage}
        className="justify-center"
      />
    </div>
  );
}

const CHECKS = [
  [
    '核对设计变量',
    '三处背景已统一使用 --od-card。',
    'Verify design tokens',
    'All three card surfaces now resolve to --od-card.',
  ],
  [
    '复核键盘路径',
    '用 Tab 依次聚焦搜索、分类和收藏，检查焦点环。',
    'Audit keyboard flow',
    'Tab across search, series tabs, and save toggles to verify focus rings.',
  ],
  [
    '确认主题预览',
    '切换浅色和深色主题，检查票号与标题对比。',
    'Check light & dark themes',
    'Toggle light and dark modes and confirm serial and heading contrast.',
  ],
  [
    '发布预览版本',
    '仅模拟发布，不上传文件。',
    'Publish preview build',
    'Simulated local release — no files are uploaded.',
  ],
] as const;

export function Review() {
  const { isEn, t } = useLocale();
  const [step, setStep] = useState(1);
  const [view, setView] = useState('checks');
  const [text, setText] = useState('');
  const [comments, setComments] = useState([
    isEn
      ? '@Mia Updated the exhibition pass — please double-check keyboard focus.'
      : '@Mia 已更新票面，麻烦复核键盘操作。',
  ]);
  const complete = step === CHECKS.length;
  const checkItems = CHECKS.map(([zhTitle, zhDetails, enTitle, enDetails]) => ({
    title: isEn ? enTitle : zhTitle,
    details: isEn ? enDetails : zhDetails,
  }));

  return (
    <Layout>
      <div className="scene-bar scene-row">
        <RiGitPullRequestLine size={20} />
        <strong>{t('Drift / 发布评审', 'Drift / Release Review')}</strong>
        <Menu mode="horizontal" value={view} onValueChange={setView} aria-label={t('评审视图', 'Review view')}>
          <MenuItem value="checks">{t('检查项', 'Checks')}</MenuItem>
          <MenuItem value="changes">{t('变更文件', 'Changed files')}</MenuItem>
        </Menu>
        <div className="scene-row scene-end">
          <Badge dot variant={complete ? 'success' : 'warning'} />
          {complete ? t('已发布', 'Published') : t('评审中', 'In review')}
          <Popover>
            <PopoverTrigger>RC 03</PopoverTrigger>
            <PopoverContent>
              {t('第三版候选稿 · 仅在本页模拟发布。', 'Release candidate 03 · simulated locally on this page.')}
            </PopoverContent>
          </Popover>
        </div>
      </div>
      <Layout.Content as="div" className="review-body">
        <div className="scene-stack">
          <h3>{t('夏季特展上线检查', 'Summer Exhibition Launch Checklist')}</h3>
          <div className="review-meter">
            {checkItems.map(({ title }, i) => (
              <span key={title} data-done={i < step} />
            ))}
          </div>
          {view === 'checks' ? (
            <TaskProgress
              labels={isEn ? { done: 'Done', running: 'Running', pending: 'Pending' } : undefined}
              steps={checkItems.map(({ title, details }, i) => ({
                id: title,
                title,
                details,
                status: i < step ? 'done' : i === step ? 'running' : 'pending',
              }))}
            />
          ) : (
            checkItems.slice(0, 3).map(({ details }, i) => (
              <div key={i}>
                <code>{['theme.css', 'gallery.tsx', 'ticket.tsx'][i]}</code>
                <p>{details}</p>
              </div>
            ))
          )}
          <Alert
            variant={complete ? 'success' : 'info'}
            description={
              complete
                ? t('模拟发布完成', 'Simulated release complete')
                : t('下一步 · ', 'Next · ') + checkItems[step].title
            }
          />
          <Button
            type="button"
            variant="primary"
            icon={<RiCheckLine />}
            onClick={() => {
              setStep(complete ? 1 : step + 1);
              setView('checks');
            }}
          >
            {complete
              ? t('重新评审', 'Restart review')
              : step === checkItems.length - 1
                ? t('模拟发布', 'Simulate publish')
                : t('确认通过，继续', 'Approve & continue')}
          </Button>
        </div>
        <div className="review-thread scene-stack">
          <Tabs variant="text" defaultValue="discussion">
            <TabsList aria-label={t('评审活动', 'Review activity')}>
              <TabsTrigger value="discussion">
                {t(`讨论 (${comments.length})`, `Discussion (${comments.length})`)}
              </TabsTrigger>
              <TabsTrigger value="history">{t('操作记录', 'Activity')}</TabsTrigger>
            </TabsList>
            <TabsPanel value="discussion" className="scene-stack">
              <ThinkingStatus label={t('Agent · 评审摘要', 'Agent · Review summary')}>
                {complete
                  ? t(
                      '本地检查已完成，预览版本已模拟发布。',
                      'Local gates passed and the preview release is complete.',
                    )
                  : t(
                      '变量检查已通过。请人工确认键盘路径和双主题表现，再发布预览。',
                      'Token audit passed. Confirm keyboard flow and light/dark themes before publishing.',
                    )}
              </ThinkingStatus>
              {comments.map((comment, i) => {
                const author = i === 0 ? 'Alex' : 'Mia';
                return (
                  <div className="review-message" key={i}>
                    <Avatar size="sm" src={withBase(memberAvatars[author])} fallback={author[0]} alt={author} />
                    <div>
                      <strong>{author}</strong>
                      <p>{comment}</p>
                    </div>
                  </div>
                );
              })}
              <Mentions
                aria-label={t('添加评审意见', 'Add review comment')}
                options={['Mia', 'Alex', 'DesignTeam']}
                placeholder={t('输入 @ 提及协作者', 'Type @ to mention a teammate')}
                emptyText={t('无匹配项', 'No matches')}
                value={text}
                onValueChange={setText}
              />
              <Button
                type="button"
                className="scene-end"
                variant="secondary"
                icon={<RiSendPlaneLine />}
                disabled={!text.trim()}
                onClick={() => {
                  setComments([...comments, text.trim()]);
                  setText('');
                }}
              >
                {t('添加评论', 'Add comment')}
              </Button>
            </TabsPanel>
            <TabsPanel value="history" className="scene-stack">
              {checkItems.slice(0, step).map(({ title }) => (
                <p key={title}>✓ {title}</p>
              ))}
            </TabsPanel>
          </Tabs>
        </div>
      </Layout.Content>
    </Layout>
  );
}
