import { useState } from 'react';
import { Alert } from 'open-design-ui/alert';
import { Button } from 'open-design-ui/button';
import { Cascader } from 'open-design-ui/cascader';
import { Checkbox } from 'open-design-ui/checkbox';
import { ColorPicker } from 'open-design-ui/color-picker';
import { DatePicker } from 'open-design-ui/date-picker';
import { Divider } from 'open-design-ui/divider';
import { Form, FormItem } from 'open-design-ui/form';
import { RiTicketLine, RiRestartLine } from 'open-design-ui/icons';
import { Input } from 'open-design-ui/input';
import { InputNumber } from 'open-design-ui/input-number';
import { Popover, PopoverContent, PopoverTrigger } from 'open-design-ui/popover';
import { Slider } from 'open-design-ui/slider';
import { Splitter } from 'open-design-ui/splitter';
import { Tabs, TabsList, TabsTrigger, TabsPanel } from 'open-design-ui/tabs';
import { Text } from 'open-design-ui/typography';
import { artworks } from './artworks';
import { useLocale } from './locale';

export function Workbench() {
  const { locale, isEn, t } = useLocale();
  const initial = {
    title: isEn ? 'Flora & Form · Summer' : '花与人 · 夏季特展',
    venue: isEn ? 'Eastbank Museum' : '东岸美术馆',
    date: '2027-06-21' as string | null,
    color: '#FF9C79',
    radius: 18,
    spacing: 24,
    numbered: true,
  };

  const [ticket, setTicket] = useState(initial);
  const { title, venue, date, color, radius, spacing, numbered } = ticket;
  const update = (changes: Partial<typeof initial>) => setTicket((prev) => ({ ...prev, ...changes }));
  const ready = !!(title.trim() && date && venue.trim());

  return (
    <>
      <div className="scene-bar scene-row">
        <RiTicketLine size={20} />
        <strong>{t('展览通行证', 'Exhibition Pass')}</strong>
        <div className="scene-end scene-row">
          <Popover>
            <PopoverTrigger>{t('变量说明', 'Token notes')}</PopoverTrigger>
            <PopoverContent className="max-w-64">
              {t(
                '票面使用 --od-card 和 --od-strong。自选色仅用于装饰条，圆角和内边距可在样式面板调整。',
                'The pass uses --od-card and --od-strong. The custom swatch tints only the accent stripe; radius and padding live under Style.',
              )}
            </PopoverContent>
          </Popover>
          <Button type="button" variant="secondary" icon={<RiRestartLine />} onClick={() => setTicket(initial)}>
            {t('重置', 'Reset')}
          </Button>
        </div>
      </div>
      <Splitter defaultSizes={[60, 40]} className="ticket-split">
        <Splitter.Panel min={40} className="ticket-stage">
          <div className="ticket" style={{ borderRadius: radius }}>
            <img src={artworks[7].src} alt={t('手持雏菊', 'Hand holding a white daisy')} />
            <div style={{ padding: spacing, borderTop: '8px solid ' + color }}>
              <small>DRIFT　 /　 ADMIT ONE</small>
              <h3>{title || t('未命名展览', 'Untitled exhibition')}</h3>
              <div className="scene-row">
                {venue || t('待定', 'TBD')} <code className="scene-end">{date ?? t('日期待定', 'Date TBD')}</code>
              </div>
              {numbered && (
                <>
                  <Divider />
                  <div className="scene-row">
                    <span className="ticket-code" aria-hidden="true" /> <code className="scene-end">№ 0028</code>
                  </div>
                </>
              )}
            </div>
          </div>
        </Splitter.Panel>
        <Splitter.Panel min={36} className="ticket-form">
          <Tabs defaultValue="content" variant="text">
            <TabsList aria-label={t('票面设置', 'Pass settings')}>
              <TabsTrigger value="content">{t('展览信息', 'Details')}</TabsTrigger>
              <TabsTrigger value="style">{t('票面样式', 'Style')}</TabsTrigger>
            </TabsList>
            <TabsPanel value="content">
              <Form onSubmit={(e) => e.preventDefault()}>
                <FormItem label={t('展览名称', 'Exhibition title')}>
                  <Input value={title} maxLength={30} onValueChange={(nextTitle) => update({ title: nextTitle })} />
                </FormItem>
                <FormItem label={t('展馆', 'Venue')}>
                  <Cascader
                    label={t('展馆', 'Venue')}
                    placeholder={t('请输入展馆', 'Select or type a venue')}
                    labels={
                      isEn
                        ? {
                            expand: 'Expand search',
                            clear: 'Clear input',
                            toggle: 'Toggle suggestions',
                            search: 'Search',
                            suggestions: 'Suggestions',
                          }
                        : undefined
                    }
                    value={venue}
                    onValueChange={(nextVenue) => update({ venue: nextVenue })}
                    suggestions={() =>
                      isEn
                        ? ['Eastbank Museum', 'West Bund Art Center', 'Riverside Gallery']
                        : ['东岸美术馆', '西岸艺术中心', '滨江艺术空间']
                    }
                    className="w-full"
                  />
                </FormItem>
                <FormItem label={t('入场日期', 'Entry date')}>
                  <DatePicker locale={locale} value={date} onValueChange={(nextDate) => update({ date: nextDate })} />
                </FormItem>
              </Form>
            </TabsPanel>
            <TabsPanel value="style">
              <div className="scene-stack">
                <div className="scene-row">
                  {t('装饰条', 'Accent stripe')}{' '}
                  <ColorPicker
                    label={t('装饰条', 'Accent stripe')}
                    value={color}
                    onValueChange={(nextColor) => update({ color: nextColor })}
                  />
                </div>
                <Text strong>{t('圆角', 'Border radius')}</Text>
                <InputNumber
                  aria-label={t('圆角', 'Border radius')}
                  labels={isEn ? { increase: 'Increase', decrease: 'Decrease' } : undefined}
                  suffix="px"
                  min={0}
                  max={48}
                  value={radius}
                  onValueChange={(v) => update({ radius: v ?? 0 })}
                />
                <Text strong>{t(`内边距 · ${spacing}px`, `Padding · ${spacing}px`)}</Text>
                <Slider
                  label={t('内边距', 'Padding')}
                  value={spacing}
                  min={12}
                  max={40}
                  onPreview={(nextSpacing) => update({ spacing: nextSpacing })}
                  onCommit={(nextSpacing) => update({ spacing: nextSpacing })}
                />
              </div>
            </TabsPanel>
          </Tabs>
          <Checkbox checked={numbered} onChange={(event) => update({ numbered: event.target.checked })}>
            {t('显示票号与条码', 'Show serial & barcode')}
          </Checkbox>
          <Alert
            variant={ready ? 'success' : 'warning'}
            description={
              ready
                ? t('信息完整，票面已同步', 'All fields ready — pass synced')
                : t('请补充展览名称、展馆与日期', 'Please fill in title, venue, and date')
            }
          />
        </Splitter.Panel>
      </Splitter>
    </>
  );
}
