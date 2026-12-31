# Roadmap / План развития

[English guide](README.md) · [Инструкция на русском](README.ru.md)

The following milestones describe proposed work. The audit runs in the browser. The demo and test fixtures use synthetic data.

## v0.1.0 · Local audit / Локальный аудит

- [x] Read CSV reports, map headers and calculate campaign totals in the browser.
- [x] Show rule-based review flags and export results or a prompt for manual analysis.
- [x] Include synthetic data and regression tests.

В первой версии можно проверить отчёт, увидеть предупреждения и сохранить расчёты. Передача данных в ИИ выполняется пользователем вручную.

## v0.2.0 · Campaign overview / Обзор кампаний

- [x] Compare spend, result volume and unit cost on a single chart.
- [x] Reset the demo target on import and show the spend share flagged for review.
- [x] List excluded record numbers grouped by reason.

Приложение показывает вымышленные данные до первой загрузки. При импорте проверяется валюта в заголовке расхода.

## Import accuracy / Точность импорта

- [x] Add synthetic Russian and English fixtures for common export layouts and test comma decimals.
- [ ] Let users restore individual duplicate rows after review.
- [x] Check the currency in the spend header against the selected currency.
- [ ] Verify the demo, upload and download flows on desktop and mobile browsers.

Критерий готовности для каждого тестового отчёта состоит в том, что расход и результат совпадают с контрольной суммой, а каждую исключённую строку можно найти.

## Planned · Comparison / Сравнение периодов

- [ ] Compare two non-overlapping periods with the same currency, event and attribution window.
- [ ] Show changes in spend, results and unit cost. Handle a zero baseline explicitly.
- [ ] Make review thresholds editable and include them in the export.

При изменении цены результата пользователь сможет увидеть оба значения, базовый период и ограничения сравнения.

## Exploration · Optional integrations / Возможные интеграции

- [ ] Evaluate local XLSX import and read-only access to Meta reports.
- [ ] Prototype an optional AI review with a preview of all shared fields and an explicit send action.

Локальный режим должен работать без интеграций. Автоматическое изменение бюджетов и запуск рекламы в этот план не входят.
