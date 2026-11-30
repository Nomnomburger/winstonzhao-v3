import type { Language } from './translations';

export const expandedBioLines: Record<Language, readonly string[]> = {
  en: [
    'i’m a product designer',
    'building digital interfaces.',
    'i believe that form serves',
    'function and great craft',
    'brings it all together.',
    'currently i’m in toronto',
    'studying industrial design',
    'at ocad university.',
  ],
  sv: [
    'jag är produktdesigner',
    'och skapar digitala gränssnitt.',
    'jag tror att form tjänar',
    'funktion och att god',
    'formgivning förenar allt.',
    'just nu är jag i toronto',
    'och studerar industridesign',
    'på ocad university.',
  ],
  zh: [
    '我是一名产品设计师',
    '打造数字界面。',
    '我相信形式服务于功能，',
    '而出色的工艺',
    '将一切融为一体。',
    '目前我在多伦多',
    '学习工业设计',
    '就读于 OCAD 大学。',
  ],
};

// The longer read below the expanded bio, one string per paragraph. These
// wrap to the bio column, so they don't need hand-placed line breaks.
// Placeholder copy for now.
export const moreBioParagraphs: Record<Language, readonly string[]> = {
  en: [
    'this is placeholder text for a longer bio. a few sentences on how i found my way into design and what keeps me curious about it.',
    'another paragraph could cover the teams i’ve worked with, the projects that taught me the most and the problems i want to solve next.',
    'and a closing note about life away from the screen: the things i make, the places i explore and the people who inspire me.',
  ],
  sv: [
    'det här är platshållartext för en längre bio. några meningar om hur jag hittade till design och vad som håller min nyfikenhet vid liv.',
    'ett annat stycke kan handla om teamen jag har arbetat med, projekten som lärt mig mest och problemen jag vill lösa härnäst.',
    'och en avslutande rad om livet bortom skärmen: det jag skapar, platserna jag utforskar och människorna som inspirerar mig.',
  ],
  zh: [
    '这是一段较长个人简介的占位文字。用几句话讲讲我是如何走上设计之路，以及是什么让我一直保持好奇。',
    '另一段可以介绍我合作过的团队、让我收获最多的项目，以及我接下来想解决的问题。',
    '最后再聊聊屏幕之外的生活：我创作的东西、我探索的地方，以及激励我的人。',
  ],
};
