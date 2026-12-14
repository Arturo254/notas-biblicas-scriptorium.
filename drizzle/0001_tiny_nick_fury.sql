ALTER TABLE `collections` ADD `clientUpdatedAt` timestamp NULL;
UPDATE `collections` SET `clientUpdatedAt` = `updatedAt` WHERE `clientUpdatedAt` IS NULL;
ALTER TABLE `collections` MODIFY `clientUpdatedAt` timestamp NOT NULL;
