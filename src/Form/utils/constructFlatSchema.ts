import { ObjectType, ArrayType, MixedType } from 'schema-typed';

import set from 'lodash/set';

/**
 * combine flat schema to nested schema
 */
export function constructFlatSchema(schema, formValue?: unknown) {
  const shape = {};

  Object.keys(schema).forEach(key => {
    set(shape, key, {
      schema: schema[key],
      primitiveType: true
    });
  });
  function convertShapeToSchema(shape, result, values: unknown[], internal?: boolean) {
    Object.keys(shape).forEach(key => {
      const currentShape = shape[key];
      const fieldValues = values.map(
        value => (value as Record<string, unknown> | undefined)?.[key]
      );
      if (Array.isArray(currentShape)) {
        const arrays = fieldValues.filter(Array.isArray);
        const homogeneous = currentShape.length === 1;
        // A single rule at index 0 stays homogeneous. Positional rules need an
        // accepting type for holes and for data rows beyond the last rule.
        const length = homogeneous
          ? 1
          : arrays.reduce((size, array) => Math.max(size, array.length), currentShape.length);
        result[key] = ArrayType().of(
          ...Array.from({ length }, (_, index) => {
            const rule = currentShape[index];
            if (!rule) {
              return MixedType();
            }
            return rule.primitiveType
              ? rule.schema
              : convertShapeToSchema(
                  rule,
                  {},
                  homogeneous ? arrays.flat() : arrays.map(array => array[index]),
                  true
                );
          })
        );
      } else {
        if (currentShape.primitiveType) {
          result[key] = currentShape.schema;
        } else {
          result[key] = convertShapeToSchema(currentShape, {}, fieldValues, true);
        }
      }
    });
    return internal ? ObjectType().shape(result) : result;
  }

  return convertShapeToSchema(shape, {}, [formValue]);
}
