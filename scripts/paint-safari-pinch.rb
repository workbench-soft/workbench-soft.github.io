# Build a temporary UI test bundle with the Xcode project library shipped with CocoaPods.
require 'rubygems'
if Gem::Specification.find_all_by_name('xcodeproj').empty?
  prefix = `brew --prefix cocoapods`.strip
  Gem.use_paths(Gem.dir, Gem.path + [File.join(prefix, 'libexec')])
end
require 'xcodeproj'

directory = ARGV.fetch(0)
project = Xcodeproj::Project.new(File.join(directory, 'Paint.xcodeproj'))
target = project.new_target(:ui_test_bundle, 'PaintPinch', :ios, '16.0')
target.add_file_references([project.main_group.new_file(File.join(__dir__, 'PaintPinch.swift'))])
target.build_configurations.each do |config|
  settings = config.build_settings
  settings['GENERATE_INFOPLIST_FILE'] = 'YES'
  settings['PRODUCT_BUNDLE_IDENTIFIER'] = 'com.workbench-soft.PaintPinch'
  settings['SWIFT_VERSION'] = '5.0'
end
project.save
scheme = Xcodeproj::XCScheme.new
scheme.add_build_target(target)
scheme.add_test_target(target)
scheme.save_as(project.path, 'PaintPinch', true)
