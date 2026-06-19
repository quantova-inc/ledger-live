/**
 * Braze extras are always Record<string, string>. These helpers convert the
 * `order` field to a number so that sorting and analytics tracking receive a
 * consistent numeric value instead of a raw string, "NaN", or undefined.
 */

export const parseOrder = (value: string | undefined): number | undefined => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isNaN(parsed) ? undefined : parsed;
};

export const sanitizeExtras = (
  extras: Record<string, string> | undefined,
): Record<string, string | number> => {
  if (!extras) return {};
  const { order, ...rest } = extras;
  const parsed = parseOrder(order);
  return parsed !== undefined ? { ...rest, order: parsed } : { ...rest };
};

const TOP_WALLET_ALWAYS_ON_CATEGORY_ID = "alwayson";

export const resolveCategoryLocation = (
  categoryExtras: Record<string, string> | undefined,
): string | undefined => {
  if (!categoryExtras) return undefined;
  if (categoryExtras.id === TOP_WALLET_ALWAYS_ON_CATEGORY_ID) return "top_wallet";
  return categoryExtras.location;
};

export const isCategoryContentCardExtras = (extras: Record<string, string> | undefined): boolean =>
  extras?.type === "category";

export type ContentCardTrackingContext = {
  cardExtras?: Record<string, string>;
  categoryExtras?: Record<string, string>;
  categoryLocation?: string;
};

export const buildContentCardTrackingProperties = ({
  cardExtras,
  categoryExtras,
  categoryLocation,
}: ContentCardTrackingContext): Record<string, string | number> => {
  const sanitized = sanitizeExtras(cardExtras);
  const page =
    categoryLocation ??
    resolveCategoryLocation(categoryExtras) ??
    (typeof sanitized.location === "string" ? sanitized.location : cardExtras?.location);

  const canvas_name = cardExtras?.canvas_name ?? categoryExtras?.canvas_name;
  const canvas_step_name = cardExtras?.canvas_step_name;

  const {
    canvas_name: _canvasName,
    canvas_step_name: _canvasStepName,
    location: _location,
    ...rest
  } = sanitized;

  return {
    ...rest,
    ...(page ? { page, location: page } : {}),
    ...(canvas_name ? { canvas_name } : {}),
    ...(canvas_step_name ? { canvas_step_name } : {}),
  };
};

export const findCategoryExtrasForCard = (
  cardExtras: Record<string, string> | undefined,
  allCards: readonly { extras: Record<string, string> }[],
): Record<string, string> | undefined => {
  const categoryId = cardExtras?.categoryId;
  if (!categoryId) return undefined;

  return allCards.find(
    candidate =>
      isCategoryContentCardExtras(candidate.extras) && candidate.extras.id === categoryId,
  )?.extras;
};
