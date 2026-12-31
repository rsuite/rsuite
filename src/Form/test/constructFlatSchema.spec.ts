import { describe, expect, it } from 'vitest';
import { ObjectType, StringType, ArrayType, SchemaModel } from 'schema-typed';
import { constructFlatSchema } from '../utils/constructFlatSchema';

describe('constructFlatSchema', () => {
  const valueShape = {
    name: '',
    address: {
      city: '',
      street: ''
    },
    items: ['', ''],
    users: [
      {
        name: '',
        address: {
          city: ''
        }
      }
    ],
    customer: {
      name: '',
      address: {
        city: '',
        street: ''
      },
      items: [''],
      users: [
        {
          name: '',
          address: {
            city: ''
          }
        }
      ]
    }
  };
  const type1 = StringType().isRequired();
  const type2 = StringType().isRequiredOrEmpty();
  const finalSchema = {
    name: type1,
    address: ObjectType()
      .shape({
        city: type1,
        street: type1
      })
      .isRequired(),
    items: ArrayType().of(type1, type2),
    users: ArrayType().of(
      ObjectType().shape({
        name: type1,
        address: ObjectType().shape({
          city: type1
        })
      })
    ),
    customer: ObjectType().shape({
      address: ObjectType().shape({
        city: type1,
        street: type1
      }),
      items: ArrayType().of(
        type1,
        ObjectType().shape({
          city: type1,
          street: type1
        })
      )
    })
  };
  const flatSchema = {
    name: type1,
    'address.city': type1,
    'address.street': type1,
    'items[0]': type1,
    'items[1]': type2,
    'users[0].name': type1,
    'users[0].address.city': type1,
    'customer.address.city': type1,
    'customer.address.street': type1,
    'customer.items[0]': type1,
    'customer.items[1].city': type1,
    'customer.items[1].street': type1
  };
  it('should convert a flat schema object to a nested schema object', () => {
    Object.keys(flatSchema).forEach(key => {
      expect(
        SchemaModel(constructFlatSchema(flatSchema)).checkForField(key, valueShape, {
          nestedObject: true
        })
      ).toEqual(
        SchemaModel(finalSchema).checkForField(key as any, valueShape, {
          nestedObject: true
        })
      );
    });
  });
  it('sizes a positional array against every row of its homogeneous parent', async () => {
    const required = StringType().isRequired();
    const values = {
      groups: [{ tags: ['', 'valid'] }, { tags: ['', 'valid', ''] }]
    };
    const model = SchemaModel(constructFlatSchema({ 'groups[0].tags[1]': required }, values));

    expect(model.check(values).groups?.hasError).toBe(false);
    expect((await model.checkAsync(values)).groups?.hasError).toBe(false);

    // The registered nested rule still applies in every homogeneous parent row.
    const invalid = { groups: [{ tags: ['', 'valid'] }, { tags: ['', '', ''] }] };
    expect(model.check(invalid).groups?.hasError).toBe(true);
    expect((await model.checkAsync(invalid)).groups?.hasError).toBe(true);
  });

  it('reads a homogeneous parent only once per schema for sibling positional rules', () => {
    let reads = 0;
    const row = { names: ['', 'Ada'], tags: ['', 'A'] };
    const groups = [row];
    Object.defineProperty(groups, 0, {
      get() {
        reads++;
        return row;
      }
    });
    const rules = { 'groups[0].names[1]': type1, 'groups[0].tags[1]': type1 };

    constructFlatSchema(rules, { groups });
    expect(reads).toBe(1);

    constructFlatSchema(rules, { groups });
    expect(reads).toBe(2);
  });

  it('keeps positional rules at high indices during sync and async validation', async () => {
    const index = 150_000;
    const items: string[] = [];
    items[0] = '';
    items[index] = '';
    const values = { items };
    const model = SchemaModel(
      constructFlatSchema({ [`items[${index}]`]: StringType().isRequired('Required') }, values)
    );

    for (const result of [model.check(values), await model.checkAsync(values)]) {
      expect(result.items?.array?.[0]?.hasError).toBe(false);
      expect(result.items?.array?.[index]?.errorMessage).toBe('Required');
    }
  });
});

it('handles a missing nested row during dependent field validation', async () => {
  const source = StringType().proxy(['groups[0].rows[2].label']);
  const required = StringType().isRequired();
  const values = { source: 'valid', groups: [{ rows: [] }] };
  const model = SchemaModel(
    constructFlatSchema(
      { source, 'groups[0].rows[0].label': required, 'groups[0].rows[1].label': required },
      values
    )
  );
  const options = { nestedObject: true };

  expect(model.checkForField('source', values, options).hasError).toBe(false);
  expect((await model.checkForFieldAsync('source', values, options)).hasError).toBe(false);
});
