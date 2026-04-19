# Organize Pro React Native Spec

Nguon thiet ke:

- File Figma local: `Organize Pro.fig`
- SVG export folder: `Organize Pro/`

Muc tieu cua file nay la lam spec ky thuat de implement app mobile bang React Native theo huong scale duoc, tach ro screen, component, theme, data model va navigation.

## Current Data Storage Note

- Ban web/prototype hien tai luu data trong browser `localStorage`.
- Chua co backend, API, database remote hoac authentication.
- Khi migrate sang React Native, storage tuong duong nen la `AsyncStorage` cho MVP local-first.
- React Native project hien tai dung Expo SDK 54 de co the chay bang Expo Go tren iPhone that. SDK 55 co the can development build hoac Expo Go moi hon trong giai doan transition.
- Data can persist local:
  - tasks
  - categories/projects neu co
  - selected theme mode
  - onboarding completion state
  - calendar/finance demo data neu module do duoc implement truoc backend
- Neu sau nay them backend, local storage se dong vai tro cache/offline layer thay vi source of truth duy nhat.

## ToDo Create Modes

Figma co bottom sheet tao item trong ToDo voi 3 che do. Logic React Native hien tai nen tach thanh 3 data path:

- `Add single task`: tao mot `TodoTask` doc lap. Neu dang chon project card thi task se gan `projectId`.
- `Add task group`: tao mot `TodoTaskGroup`, sau do tao cac `TodoTask` con tu danh sach nhap moi dong mot task. Neu khong nhap task con thi tao mot task fallback cung ten group.
- `Add full project`: tao mot `TodoProject`, tao group mac dinh `Project checklist`, sau do tao cac task con ban dau tu danh sach nhap moi dong mot task. Neu khong nhap task con thi tao task fallback `Plan project`.

Muc tieu scale:

- Project card tren dau man List lay tu `TodoProject`.
- Task list co the filter theo `selectedProjectId`.
- Task group giup sau nay them UI accordion/checklist ma khong can doi schema local storage.

## Source Inventory

Tat ca SVG export hien tai co cung kich thuoc:

- Frame width: `375`
- Frame height: `812`
- ViewBox: `0 0 375 812`
- Base scale nen dung cho React Native: `BASE_WIDTH = 375`

So luong frame theo module:

| Module | So frame | Light | Dark | Ghi chu |
| --- | ---: | ---: | ---: | --- |
| Tutorial | 6 | 3 | 3 | Onboarding carousel |
| ToDo | 24 | 12 | 12 | Core task flow |
| Calendar | 20 | 10 | 10 | Calendar/schedule flow |
| Finance | 16 | 8 | 8 | Finance/budget flow |
| Settings | 2 | 1 | 1 | Settings main |
| Profile | 2 | 1 | 1 | User profile |
| Premium Account | 2 | 1 | 1 | Paywall/premium |
| Order Summary | 2 | 1 | 1 | Purchase summary |
| Help Center | 2 | 1 | 1 | Support/help |
| Terms of Service | 2 | 1 | 1 | Legal content |

## Frame Map

### Tutorial

- `Tutorial _ Light Mode.svg`
- `Tutorial _ Light Mode-1.svg`
- `Tutorial _ Light Mode-2.svg`
- `Tutorial _ Dark Mode.svg`
- `Tutorial _ Dark Mode-1.svg`
- `Tutorial _ Dark Mode-2.svg`

Role: onboarding screens before entering the app.

### ToDo

- Light: `ToDo _ Light Mode.svg` to `ToDo _ Light Mode-11.svg`
- Dark: `ToDo _ Dark Mode.svg` to `ToDo _ Dark Mode-11.svg`

Role: primary product experience. Implement this module first.

Likely states to support:

- Task dashboard/list
- Add task
- Search task
- Task detail
- Task edit
- Empty/completed state
- Task category/project state
- Task date/time state
- Bottom navigation selected on ToDo

### Calendar

- Light: `Calendar _ Light Mode.svg` to `Calendar _ Light Mode-9.svg`
- Dark: `Calendar _ Dark Mode.svg` to `Calendar _ Dark Mode-9.svg`

Role: schedule and calendar view.

Likely states to support:

- Month/week/day overview
- Event/task list by date
- Add schedule item
- Date selection state
- Bottom navigation selected on Calendar

### Finance

- Light: `Finance _ Light Mode.svg` to `Finance _ Light Mode-7.svg`
- Dark: `Finance _ Dark Mode.svg` to `Finance _ Dark Mode-7.svg`

Role: finance/budget area inside Organize Pro.

Likely states to support:

- Finance overview
- Budget cards
- Transaction list
- Add transaction
- Chart/summary state
- Bottom navigation selected on Finance

### Account And Support

- `Profile _ Light Mode.svg`
- `Profile _ Dark Mode.svg`
- `Settings _ Light Mode.svg`
- `Settings _ Dark Mode.svg`
- `Premium Account _ Light Mode.svg`
- `Premium Account _ Dark Mode.svg`
- `Order Summary _ Light Mode.svg`
- `Order Summary _ Dark Mode.svg`
- `Help Center _ Light Mode.svg`
- `Help Center _ Dark Mode.svg`
- `Terms of Service _ Light Mode.svg`
- `Terms of Service _ Dark Mode.svg`

Role: secondary flows reachable from settings/profile.

## Recommended App Architecture

Use feature-first structure so ToDo, Calendar and Finance can grow independently.

Implementation note: use `src/core` for app bootstrap/navigation/providers. In Expo projects, folders named `app` can be interpreted as Expo Router roots, so this project avoids `src/app` because it uses React Navigation.

```text
src/
  core/
    App.tsx
    navigation/
      RootNavigator.tsx
      AuthNavigator.tsx
      MainTabs.tsx
      SettingsStack.tsx
    providers/
      ThemeProvider.tsx
      StoreProvider.tsx
  features/
    onboarding/
      screens/
        TutorialScreen.tsx
      components/
    todo/
      screens/
        TodoHomeScreen.tsx
        TodoDetailScreen.tsx
        TodoEditorScreen.tsx
      components/
        TaskCard.tsx
        TaskList.tsx
        TaskSummaryCard.tsx
        CategoryChip.tsx
        SearchHeader.tsx
      model/
        todo.types.ts
        todo.store.ts
    calendar/
      screens/
      components/
      model/
    finance/
      screens/
      components/
      model/
    account/
      screens/
      components/
      model/
  shared/
    components/
      AppButton.tsx
      AppTextInput.tsx
      AppHeader.tsx
      BottomSheet.tsx
      EmptyState.tsx
      IconButton.tsx
      Screen.tsx
      SegmentedControl.tsx
    theme/
      colors.ts
      spacing.ts
      typography.ts
      radius.ts
      shadows.ts
      scale.ts
      index.ts
    assets/
      icons/
      images/
    utils/
      date.ts
      format.ts
```

## Navigation Model

Recommended libraries:

- `@react-navigation/native`
- `@react-navigation/native-stack`
- `@react-navigation/bottom-tabs`

Route groups:

```ts
type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: undefined;
  SettingsStack: undefined;
  Premium: undefined;
  OrderSummary: undefined;
  HelpCenter: undefined;
  TermsOfService: undefined;
};

type MainTabParamList = {
  Todo: undefined;
  Calendar: undefined;
  Finance: undefined;
  Profile: undefined;
};

type TodoStackParamList = {
  TodoHome: undefined;
  TodoDetail: { taskId: string };
  TodoEditor: { taskId?: string };
};
```

Primary navigation:

- First launch: `Onboarding`
- Main app: `MainTabs`
- Tabs: `Todo`, `Calendar`, `Finance`, `Profile`
- Settings/support screens open from `Profile` or `SettingsStack`

## Theme System

SVG export contains both light and dark frames. Do not duplicate screen logic for each mode. Build one component tree and feed it theme tokens.

Recommended theme shape:

```ts
type AppTheme = {
  mode: 'light' | 'dark';
  colors: {
    background: string;
    surface: string;
    surfaceMuted: string;
    text: string;
    textMuted: string;
    border: string;
    primary: string;
    primaryMuted: string;
    danger: string;
    warning: string;
    success: string;
  };
};
```

Observed color candidates from SVG:

| Token | Light candidate | Dark candidate | Notes |
| --- | --- | --- | --- |
| `background` | `#FFFFFF`, `#F9FAFB`, `#F5F6F9` | `#0D0F22`, `#0C0D1F` | Use per screen background. |
| `surface` | `#FFFFFF`, `#F9F9FB`, `#EAEAF2` | `#171930`, `#1E203B`, `#2F3045` | Cards and panels. |
| `text` | `#171930` | `#FFFFFF` | Main text. |
| `textMuted` | `#52525C`, `#BAC2CB` | `#BAC2CB`, `#BBBBC4` | Secondary text. |
| `border` | `#E5E8EB`, `#DFE1E4` | `#303146`, `#3C3F5D` | Dividers, outlines. |
| `primary` | `#2F8BE6`, `#4886E8` | `#4886E8`, gradient colors | Primary action/accent. |
| `warning` | `#FED953`, `#F18C27` | `#F18C27` | Charts/status. |
| `danger` | `#D60A2E`, `#BB476C` | `#BB476C` | Error/delete/status. |

Implementation rule:

- Keep exact SVG colors as reference, but centralize all runtime colors in `shared/theme/colors.ts`.
- Do not hardcode colors inside feature screens.
- Components receive semantic tokens, not raw hex values.

## Scaling And Layout

The design is based on `375 x 812`. Implement layout using a base scale function, but avoid scaling every text size blindly.

Recommended utilities:

```ts
import { Dimensions, PixelRatio } from 'react-native';

const BASE_WIDTH = 375;
const { width } = Dimensions.get('window');

export const scale = (value: number) => {
  return PixelRatio.roundToNearestPixel((width / BASE_WIDTH) * value);
};

export const moderateScale = (value: number, factor = 0.5) => {
  return value + (scale(value) - value) * factor;
};
```

Rules:

- Horizontal spacing, card width, icon box and image dimensions can use `scale`.
- Font sizes should use `moderateScale`, with min/max where needed.
- Use `SafeAreaView` or `react-native-safe-area-context` on every screen.
- Main screens should use `ScrollView` or `FlatList` with `contentContainerStyle`, never fixed absolute height for content.
- Use `minHeight: '100%'` style patterns rather than hardcoding `812`.
- Bottom tab height must account for safe area inset.
- Large cards should use percentage/flex width, then clamp with design spacing.

Recommended spacing tokens:

```ts
export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};
```

Recommended radius tokens:

```ts
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
};
```

## Shared Component Contracts

### `Screen`

Responsibilities:

- Apply safe area.
- Apply theme background.
- Provide default horizontal padding.
- Allow scrollable or fixed layout.

Props:

```ts
type ScreenProps = {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
};
```

### `AppHeader`

Responsibilities:

- Render screen title.
- Optional back button.
- Optional right actions like search/add/settings.

Props:

```ts
type AppHeaderProps = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  right?: React.ReactNode;
};
```

### `TaskCard`

Responsibilities:

- Render task title, time/date, category/project, completion state.
- Support press, complete toggle and optional trailing action.

Props:

```ts
type TaskCardProps = {
  task: TodoTask;
  onPress: () => void;
  onToggleDone: () => void;
};
```

### `BottomTabs`

Responsibilities:

- Match app module navigation.
- Use active/inactive theme colors.
- Respect bottom safe area.

Tabs:

- ToDo
- Calendar
- Finance
- Profile

## Data Models

### Todo

```ts
type TodoPriority = 'low' | 'medium' | 'high';

type TodoTask = {
  id: string;
  title: string;
  description?: string;
  dueAt?: string;
  completedAt?: string;
  projectId?: string;
  categoryId?: string;
  priority: TodoPriority;
  isDone: boolean;
  createdAt: string;
  updatedAt: string;
};

type TodoCategory = {
  id: string;
  name: string;
  color: string;
  icon?: string;
};
```

### Calendar

```ts
type CalendarEvent = {
  id: string;
  title: string;
  startsAt: string;
  endsAt?: string;
  taskId?: string;
  color?: string;
};
```

### Finance

```ts
type FinanceTransaction = {
  id: string;
  title: string;
  amount: number;
  currency: string;
  type: 'income' | 'expense';
  categoryId?: string;
  occurredAt: string;
};
```

## State Management

Start simple:

- Local state for form screens.
- Zustand or Redux Toolkit for app-level stores.
- Persist local data with AsyncStorage.

Suggested stores:

- `theme.store.ts`: theme mode, system mode preference.
- `todo.store.ts`: tasks, categories, filters.
- `calendar.store.ts`: events and selected date.
- `finance.store.ts`: transactions, budgets, filters.
- `onboarding.store.ts`: hasCompletedOnboarding.

Persistence:

- `tasks`
- `categories`
- `themeMode`
- `hasCompletedOnboarding`
- finance/calendar data if implemented offline-first.

## Asset Strategy

Do not render whole exported screen SVGs as production UI. Use them as visual references.

Use SVGs this way:

- Extract icons as individual SVG components only if needed.
- Recreate layout with React Native `View`, `Text`, `Pressable`, `FlatList`, `ScrollView`.
- Keep exported full-screen SVGs in `design-reference/` or outside app bundle.

Recommended app asset structure:

```text
src/shared/assets/
  icons/
    AddIcon.tsx
    SearchIcon.tsx
    CalendarIcon.tsx
    TodoIcon.tsx
    FinanceIcon.tsx
    ProfileIcon.tsx
  images/
```

If using SVG in React Native:

- Install `react-native-svg`.
- Convert icons to component form with `react-native-svg-transformer` or manual components.
- Keep icon color configurable through `stroke`/`fill` props.

## Implementation Order

1. Project setup: React Native/Expo, navigation, theme provider, scale utilities.
2. Shared components: `Screen`, `AppHeader`, `AppButton`, `IconButton`, `BottomTabs`.
3. Onboarding: implement 3 tutorial screens with light/dark support.
4. ToDo MVP:
   - Home list
   - Add/edit task
   - Complete/delete task
   - Search/filter
   - AsyncStorage persistence
5. Calendar MVP:
   - Selected date
   - Events/tasks by date
6. Finance MVP:
   - Summary
   - Transaction list
7. Account flows:
   - Profile
   - Settings
   - Premium
   - Help Center
   - Terms of Service

## Acceptance Criteria

- App runs on iOS and Android.
- Layout matches the `375 x 812` design at base size.
- UI remains usable on smaller and larger phones.
- Light/dark mode uses the same screen components and different theme tokens.
- No full-screen SVG is used as app UI.
- ToDo data persists after app restart.
- Bottom tab navigation preserves selected module state.
- Text does not overflow fixed-width cards; long task titles wrap or truncate intentionally.

## Open Items

- SVG export converted text to paths, so exact copy and semantic text labels must be confirmed manually from design.
- Need identify exact role of each numbered `ToDo`, `Calendar`, and `Finance` frame.
- Need extract or recreate icon set as reusable React Native SVG components.
- Need decide whether Finance is in MVP or later phase, because ToDo appears to be the core product.
