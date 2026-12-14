const {
  accountDataStore,
  isAllowedStorageKey,
  isRecord,
  validateStorageValue
} = require('../utils/accountDataStore');

const MAX_IMPORT_BYTES = 8 * 1024 * 1024;
const MAX_IMPORT_ITEMS = 40;

function validateItems(items) {
  if (!isRecord(items) || Object.keys(items).length > MAX_IMPORT_ITEMS) {
    return 'Los datos a importar no tienen un formato válido';
  }

  let totalBytes = 0;
  for (const [key, value] of Object.entries(items)) {
    if (!isAllowedStorageKey(key) || !validateStorageValue(value)) {
      return 'Uno o más datos no son válidos';
    }
    totalBytes += Buffer.byteLength(value, 'utf8');
    if (totalBytes > MAX_IMPORT_BYTES) return 'El total de datos supera el límite permitido';
  }

  return null;
}

function createAccountDataController(store = accountDataStore) {
  return {
    async list(req, res, next) {
      try {
        res.json({ items: await store.getItems(req.user.id) });
      } catch (error) {
        next(error);
      }
    },

    async put(req, res, next) {
      try {
        const { key } = req.params;
        const { value } = req.body || {};
        if (!isAllowedStorageKey(key) || !validateStorageValue(value)) {
          return res.status(422).json({ error: 'La clave o el valor no son válidos' });
        }

        await store.putItem(req.user.id, key, value);
        res.json({ key, value });
      } catch (error) {
        next(error);
      }
    },

    async remove(req, res, next) {
      try {
        const { key } = req.params;
        if (!isAllowedStorageKey(key)) {
          return res.status(422).json({ error: 'La clave no es válida' });
        }

        await store.removeItem(req.user.id, key);
        res.status(204).end();
      } catch (error) {
        next(error);
      }
    },

    async importLegacy(req, res, next) {
      try {
        const items = req.body?.items;
        const validationError = validateItems(items);
        if (validationError) return res.status(422).json({ error: validationError });

        const result = await store.importItems(req.user.id, items);
        res.json(result);
      } catch (error) {
        next(error);
      }
    }
  };
}

const accountDataController = createAccountDataController();

module.exports = { accountDataController, createAccountDataController };
