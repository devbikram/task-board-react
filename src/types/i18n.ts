export type Primitive = string | number | boolean | null | undefined;

export type TranslationParams = Record<string, string | number>;

export type Join<Left extends string, Right extends string> = `${Left}.${Right}`;

export type LeafPaths<T> = T extends Primitive
  ? never
  : {
      [Key in keyof T & string]: T[Key] extends string
        ? Key
        : T[Key] extends object
          ? Join<Key, LeafPaths<T[Key]> & string>
          : never;
    }[keyof T & string];
