# Begär snabbare granskning (Expedited App Review) utan klick – samma formulär som
# developer.apple.com/contact/app-store/?topic=expedite, via Apple ID-sessionen (fastlane/spaceship, som apple-webb.rb).
# Skickar ALDRIG ett lösenord: är sessionen ute skriver skriptet SESSION_UTGANGEN – kör då /apple-inloggning.
# Första gången 2026-12-10 för Console Empire 1.0 (en vecka i In Review, skälet julhandeln). Apple svarade
# «We'll expedite review for Console Empire». Använd sparsamt: för många begäran ger nej i framtiden.
# Kräver Carls ja för varje begäran (det är ett meddelande till Apple i hans namn).
#   ruby app/tools/apple-expedite.rb lista                          apparna som kan väljas i formuläret
#   ruby app/tools/apple-expedite.rb skicka <apple-id> "<namn>" <textfil>   skicka begäran (texten på engelska)
require 'spaceship'
require 'json'
require 'uri'

USER = File.read(File.join(Dir.home, '.secrets', 'apple-id.txt')).strip
ENV['FASTLANE_PASSWORD'] = 'anvands-inte-sessionen-kontrolleras-forst'
TEAM = { namn: 'Carl Palsson', id: 'GYTVJ3CTBJ', typ: 'Individual', medlemskap: 'Apple Developer Program' }.freeze
URL = 'https://developer.apple.com/contact/app-store/?topic=expedite'

c = Spaceship::TunesClient.new
c.user = USER
abort('SESSION_UTGANGEN – kör /apple-inloggning') unless c.send(:load_session_from_file)
Spaceship::Tunes.login(USER, ENV['FASTLANE_PASSWORD'])
cl = Spaceship::Tunes.client

case ARGV[0]
when 'lista'
  r = cl.request(:get, "https://developer.apple.com/contact/app-store/services/?teamId=#{TEAM[:id]}")
  b = r.body.is_a?(String) ? JSON.parse(r.body) : r.body
  (b['data'] || {}).each { |id, namn| puts "#{id}  #{Array(namn).first}" }
when 'skicka'
  id, namn, fil = ARGV[1], ARGV[2], ARGV[3]
  abort('ange <apple-id> "<namn>" <textfil>') unless id && namn && fil && File.exist?(fil)
  falt = [['form_topic', 'expedite'], ['contact_name', TEAM[:namn]], ['contact_email', USER],
          ['contact_team_name', TEAM[:namn]], ['contact_team_id', TEAM[:id]], ['contact_team_entity_type', TEAM[:typ]],
          ['contact_team_memberships[]', TEAM[:medlemskap]],
          ['expedite_app_name', namn], ['expedite_app_id_req', id], ['expedite_app_platform', 'ios'],
          ['req_description_appeal', File.read(fil).strip], ['action:contactTeam!save', 'Send']]
  r = cl.request(:post, URL) do |q|
    q.headers['Content-Type'] = 'application/x-www-form-urlencoded'
    q.headers['Referer'] = URL
    q.headers['Origin'] = 'https://developer.apple.com'
    q.body = URI.encode_www_form(falt)
  end
  html = r.body.to_s
  main = html[/<main.*?<\/main>/m] || html
  text = main.gsub(/<script.*?<\/script>/m, '').gsub(/<[^>]+>/, ' ').gsub(/\s+/, ' ').strip
  puts "STATUS #{r.status}"
  puts text.sub(/\A.*?Sign Out\s*/, '')[0, 400]
else
  abort('kommandon: lista | skicka <apple-id> "<namn>" <textfil>')
end
