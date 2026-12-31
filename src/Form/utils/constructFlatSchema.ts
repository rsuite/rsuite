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
  function convertShapeToSchema(shape, result, getValues: () => unknown[], internal?: boolean) {
    // Sibling positional rules can share the same parent rows for this build.
    let values: unknown[] | undefined;
    Object.keys(shape).forEach(key => {
      const currentShape = shape[key];
      // Only positional arrays need data to size their tuple. Defer walking
      // parent rows until we encounter one, even under a homogeneous array.
      const getFieldValues = () => {
        values ??= getValues();
        return values.map(value => (value as Record<string, unknown> | undefined)?.[key]);
      };

      if (Array.isArray(currentShape)) {
        const getRule = (rule, getItems: () => unknown[]) =>
          rule.primitiveType ? rule.schema : convertShapeToSchema(rule, {}, getItems, true);

        if (currentShape.length === 1) {
          result[key] = ArrayType().of(
            getRule(currentShape[0], () => getFieldValues().filter(Array.isArray).flat())
          );
          return;
        }

        const arrays = getFieldValues().filter(Array.isArray);
        // schema-typed uses this same tuple for field lookup and both validators.
        // Populate it in place to avoid passing one argument per row to of().
        const arrayType = ArrayType().of();
        const rules = arrayType.arrayTypeSchemaSpec;
        if (Array.isArray(rules)) {
          rules.length = arrays.reduce(
            (size, array) => Math.max(size, array.length),
            currentShape.length
          );
          const unruled = MixedType();
          rules.fill(unruled);
          currentShape.forEach((rule, index) => {
            rules[index] = getRule(rule, () => arrays.map(array => array[index]));
          });

          // schema-typed dereferences a tuple entry before checking if it exists.
          // A mounted control or a dependent field can outlive its data row.
          // Only guard lookup, leaving the validators' tuple and its length intact.
          arrayType.arrayTypeSchemaSpec = new Proxy(rules, {
            get(target, key, receiver) {
              if (typeof key === 'string' && /^\d+$/.test(key) && Number(key) >= target.length) {
                return unruled;
              }
              return Reflect.get(target, key, receiver);
            }
          });
        }
        result[key] = arrayType;
      } else {
        if (currentShape.primitiveType) {
          result[key] = currentShape.schema;
        } else {
          result[key] = convertShapeToSchema(currentShape, {}, getFieldValues, true);
        }
      }
    });
    return internal ? ObjectType().shape(result) : result;
  }

  return convertShapeToSchema(shape, {}, () => [formValue]);
}
